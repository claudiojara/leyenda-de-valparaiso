// js/game.js
// Lógica del juego: estados, escenas, warps, progreso, niebla, puente con la UI HTML.
// Usa SOLO la API pública de ENGINE (nunca dibuja pixeles a mano, nunca toca rAF).
// Contrato: docs/plan/diseno-juego.md §6, §7

window.GAME = (function () {
  "use strict";

  // ---- Enum de estados (§1.5 / §6.11) -------------------------------------
  const State = {
    TITULO: "TITULO",
    INTRO: "INTRO",
    PLAYING: "PLAYING",
    DIALOG: "DIALOG",
    TRANSITION: "TRANSITION",
    ALBUM: "ALBUM",
    FINAL: "FINAL",
    CREDITS: "CREDITS"
  };

  const ESCENA_INICIAL = "EL_PLAN";
  const VELOCIDAD_PLAYER = 1; // px por paso fijo
  const CAJA_PIES = { w: 12, h: 8, offX: 2, offY: 8 }; // AABB de colisión (§6.7)
  const NOMBRE_SPRITE_POR_TIPO = { recuerdo: "recuerdo", cartel: "cartel" };
  const SOLIDO_POR_TIPO = { npc: true, cartel: true, deco: false, recuerdo: false };

  // Niebla / camanchaca (§1.6, §6.6 ítem 5): alpha MÁXIMO al empezar el juego
  // (antes 0.55 -> lavaba toda la pantalla en gris). Bajado para que se note
  // el progreso sin aplastar los colores del mundo.
  const FOG_ALPHA_MAX = 0.28;
  // Blanco-celeste frío tipo "camanchaca" real (neblina costera), no gris plomo.
  const FOG_COLOR = "#dce9f0";

  // ---- Estado global del juego (§6.11) -------------------------------------
  const state = {
    mode: State.TITULO,
    scene: null,
    sceneData: null,
    player: { tx: 0, ty: 0, px: 0, py: 0, facing: "down", animFrame: 0, moving: false },
    hitos: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false, 7: false, 8: false },
    hitosEncontrados: 0,
    fogAlpha: FOG_ALPHA_MAX,
    flags: {},
    // internos (no forman parte del contrato de §6.11, uso interno de game.js)
    _clock: 0,
    _clockWalk: 0,
    _cooldownWarp: 0,
    _transicion: null,
    _albumRevelado: {}
  };

  // ---- Contenido seguro (fallback si content.js falta o está incompleto) --
  function contenido() {
    const c = window.CONTENT || {};
    return {
      intro: Array.isArray(c.intro) ? c.intro : [{ speaker: "narrador", text: "..." }],
      hitos: c.hitos || {},
      npcs: c.npcs || {},
      final: Array.isArray(c.final) ? c.final : [{ speaker: "gato", text: "¡Lo lograste!" }],
      ui: Object.assign({
        tituloJuego: "La Leyenda de Valparaíso",
        subtitulo: "El Tesoro de los Cerros",
        presionaZ: "Presiona Z para comenzar",
        hudLabel: "Recuerdos",
        albumTitulo: "Álbum del Patrimonio",
        silueta: "???"
      }, c.ui || {}),
      creditos: c.creditos || null
    };
  }

  // ==========================================================================
  // Carga de escena (§6.10, §4)
  // ==========================================================================
  function loadScene(key, opts) {
    const sceneData = window.ENGINE.loadSceneData(key);
    state.scene = key;
    state.sceneData = sceneData;
    if (!sceneData) return; // ENGINE ya logueó el error; el juego no revienta

    const map = sceneData.map;

    // Colisión extra por entities "sólidas" (npc/cartel) que no son tiles.
    (map.entities || []).forEach(function (ent) {
      const solido = ent.solid !== undefined ? !!ent.solid : !!SOLIDO_POR_TIPO[ent.type];
      if (solido) {
        window.ENGINE.marcarSolido(sceneData.collisionGrid, ent.x, ent.y, true);
      }
    });

    const destino = (opts && opts.destX !== undefined) ? { x: opts.destX, y: opts.destY } : (map.spawn || { x: 1, y: 1 });
    state.player.tx = destino.x;
    state.player.ty = destino.y;
    state.player.px = destino.x * window.ENGINE.TILE;
    state.player.py = destino.y * window.ENGINE.TILE;
    state.player.facing = (opts && opts.facing) || state.player.facing || "down";
    state.player.moving = false;

    state._cooldownWarp = 400; // ms: evita re-disparar el warp de vuelta apenas se entra

    window.ENGINE.camera.follow(state.player.px + 8, state.player.py + 8, map.w, map.h);
  }

  // ==========================================================================
  // Movimiento + colisión (§6.7)
  // ==========================================================================
  function _cajaPies(px, py) {
    return { x: px + CAJA_PIES.offX, y: py + CAJA_PIES.offY, w: CAJA_PIES.w, h: CAJA_PIES.h };
  }

  function _cajaColisiona(grid, caja) {
    const TILE = window.ENGINE.TILE;
    const x0 = Math.floor(caja.x / TILE);
    const x1 = Math.floor((caja.x + caja.w - 1) / TILE);
    const y0 = Math.floor(caja.y / TILE);
    const y1 = Math.floor((caja.y + caja.h - 1) / TILE);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        if (window.ENGINE.solidAt(grid, tx, ty)) return true;
      }
    }
    return false;
  }

  function _actualizarMovimiento(dt) {
    const keys = window.ENGINE.keys;
    let dx = 0, dy = 0;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;

    state.player.moving = (dx !== 0 || dy !== 0);

    if (dx < 0) state.player.facing = "left";
    else if (dx > 0) state.player.facing = "right";
    else if (dy < 0) state.player.facing = "up";
    else if (dy > 0) state.player.facing = "down";

    if (!state.sceneData) return;
    const grid = state.sceneData.collisionGrid;

    if (dx !== 0) {
      const nuevaX = state.player.px + dx * VELOCIDAD_PLAYER;
      if (!_cajaColisiona(grid, _cajaPies(nuevaX, state.player.py))) {
        state.player.px = nuevaX;
      }
    }
    if (dy !== 0) {
      const nuevaY = state.player.py + dy * VELOCIDAD_PLAYER;
      if (!_cajaColisiona(grid, _cajaPies(state.player.px, nuevaY))) {
        state.player.py = nuevaY;
      }
    }

    const TILE = window.ENGINE.TILE;
    state.player.tx = Math.floor((state.player.px + 8) / TILE);
    state.player.ty = Math.floor((state.player.py + 15) / TILE);

    if (state.player.moving) {
      state._clockWalk += dt;
      state.player.animFrame = Math.floor(state._clockWalk / 150) % 2;
    } else {
      state._clockWalk = 0;
      state.player.animFrame = 0;
    }

    window.ENGINE.camera.follow(state.player.px + 8, state.player.py + 8, state.sceneData.map.w, state.sceneData.map.h);
  }

  // ==========================================================================
  // Warps (§4.5, §6.10)
  // ==========================================================================
  function _revisarWarp() {
    if (state._cooldownWarp > 0 || !state.sceneData) return;
    const warps = state.sceneData.map.warps || [];
    for (let i = 0; i < warps.length; i++) {
      const w = warps[i];
      if (w.x === state.player.tx && w.y === state.player.ty) {
        triggerWarp(w);
        return;
      }
    }
  }

  function triggerWarp(warp) {
    state.mode = State.TRANSITION;
    const esAscensor = warp.sprite === "estacion_ascensor" || /ascensor/i.test(warp.label || "") || warp.tipo === "ascensor";
    state._transicion = { warp: warp, fase: "fadeOut", timer: 0, esAscensor: esAscensor };
    window.ENGINE.fade.to(1, 250);
  }

  function _actualizarTransicion(dt) {
    const t = state._transicion;
    if (!t) { state.mode = State.PLAYING; return; }
    t.timer += dt;

    if (t.fase === "fadeOut") {
      if (window.ENGINE.fade.done) {
        if (t.esAscensor) {
          t.fase = "cabina";
          t.timer = 0;
        } else {
          _completarWarp(t);
        }
      }
    } else if (t.fase === "cabina") {
      if (t.timer >= 600) {
        _completarWarp(t);
      }
    }
  }

  function _completarWarp(t) {
    const warp = t.warp;
    loadScene(warp.dest, { destX: warp.destX, destY: warp.destY });
    window.ENGINE.fade.to(0, 250);
    // Espera a que termine el fade-in (ver update(), caso TRANSITION) para volver a PLAYING.
    state._transicion = { warp: warp, fase: "esperandoFadeIn", timer: 0, esAscensor: t.esAscensor };
    state._esperandoFadeIn = true;
  }

  // ==========================================================================
  // Interacción (§6.8)
  // ==========================================================================
  const VECTOR_FACING = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

  function _buscarEntityEn(tx, ty) {
    if (!state.sceneData) return null;
    const entities = state.sceneData.map.entities || [];
    for (let i = 0; i < entities.length; i++) {
      const e = entities[i];
      if (e.x === tx && e.y === ty) return e;
    }
    return null;
  }

  function _entityEsInteractuable(e) {
    if (!e) return false;
    if (e.type === "recuerdo") return !state.hitos[e.hito];
    return e.type === "npc" || e.type === "cartel";
  }

  function interact() {
    if (state.mode !== State.PLAYING || !state.sceneData) return;
    const vec = VECTOR_FACING[state.player.facing] || { x: 0, y: 1 };
    const tx = state.player.tx, ty = state.player.ty;

    let e = _buscarEntityEn(tx, ty); // tile actual (recuerdos que se pisan)
    if (!_entityEsInteractuable(e)) {
      e = _buscarEntityEn(tx + vec.x, ty + vec.y); // tile de enfrente
    }
    if (!_entityEsInteractuable(e)) return;

    if (e.type === "recuerdo") {
      collectHito(e.hito);
      return;
    }

    const npc = contenido().npcs[e.dialogRef] || { dialogo: [{ speaker: "npc", text: "..." }] };
    state.mode = State.DIALOG;
    window.ENGINE.dialog.open(npc.dialogo, function () {
      state.mode = State.PLAYING;
    });
  }

  function collectHito(n) {
    if (state.hitos[n]) return;
    state.hitos[n] = true;
    state.hitosEncontrados = Object.keys(state.hitos).filter(function (k) { return state.hitos[k]; }).length;
    state.fogAlpha = FOG_ALPHA_MAX * (1 - state.hitosEncontrados / 8);

    const datoHito = contenido().hitos[String(n)] || { dialogo: [{ speaker: "gato", text: "¡Un recuerdo patrimonial!" }] };

    state.mode = State.DIALOG;
    window.ENGINE.dialog.open(datoHito.dialogo, function () {
      GAME.ui.addAlbumCard(n);
      GAME.ui.updateHUD();
      if (state.hitosEncontrados >= 8) {
        _iniciarFinal();
      } else {
        state.mode = State.ALBUM;
        GAME.ui.showAlbum();
      }
    });
  }

  function _iniciarFinal() {
    state.mode = State.FINAL;
    window.ENGINE.dialog.open(contenido().final, function () {
      GAME.ui.showFinal();
    });
  }

  // ==========================================================================
  // Álbum / Título / Créditos / Final (bridge con DOM, §6.12, §7)
  // ==========================================================================
  const dom = {};

  function _cachearDom() {
    dom.root = document.getElementById("game-root");
    dom.canvas = document.getElementById("screen");
    dom.overlayTitle = document.getElementById("overlay-title");
    dom.overlayAlbum = document.getElementById("overlay-album");
    dom.overlayFinal = document.getElementById("overlay-final");
    dom.overlayCredits = document.getElementById("overlay-credits");
    dom.albumGrid = document.getElementById("album-grid");
    dom.albumClose = document.getElementById("album-close");
    dom.btnVerCreditos = document.getElementById("btn-ver-creditos");
    dom.btnCreditosCerrar = document.getElementById("btn-creditos-cerrar");
    dom.btnAlbum = document.getElementById("btn-album");
    dom.btnAcercaDe = document.getElementById("btn-acerca-de");
    dom.touchControls = document.getElementById("touch-controls");
  }

  function _ocultarOverlays() {
    [dom.overlayTitle, dom.overlayAlbum, dom.overlayFinal, dom.overlayCredits].forEach(function (el) {
      if (el) el.classList.add("hidden");
    });
  }

  function _crearGridAlbum() {
    if (!dom.albumGrid) return;
    dom.albumGrid.innerHTML = "";
    const ui = contenido().ui;
    for (let n = 1; n <= 8; n++) {
      const card = document.createElement("div");
      card.className = "album-card";
      card.dataset.hito = String(n);

      const silueta = document.createElement("div");
      silueta.className = "album-silueta";
      silueta.textContent = ui.silueta;

      const img = document.createElement("img");
      img.className = "album-foto";
      img.alt = "";
      img.style.display = "none";
      img.onerror = function () { img.style.display = "none"; };

      const titulo = document.createElement("div");
      titulo.className = "album-titulo";

      const texto = document.createElement("div");
      texto.className = "album-texto";

      const sabias = document.createElement("div");
      sabias.className = "album-sabias";

      card.appendChild(silueta);
      card.appendChild(img);
      card.appendChild(titulo);
      card.appendChild(texto);
      card.appendChild(sabias);
      dom.albumGrid.appendChild(card);
    }
  }

  function _revelarCardAlbum(n) {
    if (!dom.albumGrid) return;
    const card = dom.albumGrid.querySelector('.album-card[data-hito="' + n + '"]');
    if (!card) return;
    const dato = contenido().hitos[String(n)];
    if (!dato || !dato.album) return; // sin data: se queda en silueta (robustez)

    card.classList.add("encontrado");
    const img = card.querySelector(".album-foto");
    const titulo = card.querySelector(".album-titulo");
    const texto = card.querySelector(".album-texto");
    const sabias = card.querySelector(".album-sabias");

    if (img && dato.album.foto) {
      img.src = dato.album.foto;
      img.style.display = "";
    }
    if (titulo) titulo.textContent = dato.album.titulo || dato.nombre || ("Recuerdo " + n);
    if (texto) texto.textContent = dato.album.texto || "";
    if (sabias) sabias.textContent = dato.album.sabiasQue || "";
  }

  function _construirCreditos() {
    if (!dom.overlayCredits) return;
    const c = contenido();

    const contFotos = dom.overlayCredits.querySelector("#creditos-fotos");
    if (contFotos) {
      contFotos.innerHTML = "";
      for (let n = 1; n <= 8; n++) {
        const dato = c.hitos[String(n)];
        const linea = document.createElement("p");
        const titulo = dato && dato.album ? (dato.album.titulo || dato.nombre) : ("Recuerdo " + n);
        const fuente = dato && dato.album ? dato.album.fuente : null;
        linea.textContent = titulo + ": " + (fuente || "atribución pendiente");
        contFotos.appendChild(linea);
      }
    }

    // Equipo (opcional): solo si content.js define window.CONTENT.creditos.
    const contEquipo = dom.overlayCredits.querySelector("#creditos-equipo");
    if (contEquipo) {
      contEquipo.innerHTML = "";
      const lista = _normalizarCreditosEquipo(c.creditos);
      lista.forEach(function (linea) {
        const p = document.createElement("p");
        p.textContent = linea;
        contEquipo.appendChild(p);
      });
    }
  }

  function _normalizarCreditosEquipo(creditos) {
    if (!creditos) return [];
    if (typeof creditos === "string") return [creditos];
    if (Array.isArray(creditos)) {
      return creditos.map(function (item) {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          return Object.values(item).filter(Boolean).join(" — ");
        }
        return String(item);
      });
    }
    if (typeof creditos === "object") {
      return Object.values(creditos).filter(Boolean).map(String);
    }
    return [];
  }

  const ui = {
    showTitle: function () {
      _ocultarOverlays();
      if (dom.overlayTitle) dom.overlayTitle.classList.remove("hidden");
      const ui2 = contenido().ui;
      const t = document.getElementById("titulo-juego-texto");
      const s = document.getElementById("titulo-subtitulo-texto");
      const p = document.getElementById("titulo-presiona-texto");
      if (t) t.textContent = ui2.tituloJuego;
      if (s) s.textContent = ui2.subtitulo;
      if (p) p.textContent = ui2.presionaZ;
    },
    hideTitle: function () {
      if (dom.overlayTitle) dom.overlayTitle.classList.add("hidden");
    },
    showAlbum: function () {
      _ocultarOverlays();
      for (let n = 1; n <= 8; n++) {
        if (state.hitos[n]) _revelarCardAlbum(n);
      }
      if (dom.overlayAlbum) dom.overlayAlbum.classList.remove("hidden");
    },
    hideAlbum: function () {
      if (dom.overlayAlbum) dom.overlayAlbum.classList.add("hidden");
    },
    addAlbumCard: function (n) {
      _revelarCardAlbum(n);
    },
    updateHUD: function () {
      // HUD in-canvas: no requiere DOM, se recalcula en cada render (§6.12).
    },
    showFinal: function () {
      _ocultarOverlays();
      if (dom.overlayFinal) dom.overlayFinal.classList.remove("hidden");
    },
    showCredits: function () {
      _construirCreditos();
      _ocultarOverlays();
      if (dom.overlayCredits) dom.overlayCredits.classList.remove("hidden");
    }
  };

  function _toggleAlbum() {
    if (state.mode === State.PLAYING) {
      state.mode = State.ALBUM;
      ui.showAlbum();
    } else if (state.mode === State.ALBUM) {
      state.mode = State.PLAYING;
      ui.hideAlbum();
    }
  }

  // ==========================================================================
  // Update (§6.2, por modo)
  // ==========================================================================
  function update(dt) {
    state._clock += dt;
    if (state._cooldownWarp > 0) state._cooldownWarp -= dt;

    switch (state.mode) {
      case State.TITULO:
        if (window.ENGINE.pressed("action")) {
          state.mode = State.INTRO;
          window.ENGINE.dialog.open(contenido().intro, function () {
            state.mode = State.PLAYING;
            state.flags.introVista = true;
          });
          ui.hideTitle();
          if (!state.sceneData) loadScene(ESCENA_INICIAL);
        }
        break;

      case State.INTRO:
        if (window.ENGINE.pressed("action")) window.ENGINE.dialog.advance();
        break;

      case State.PLAYING:
        _actualizarMovimiento(dt);
        _revisarWarp();
        if (window.ENGINE.pressed("action")) interact();
        if (window.ENGINE.pressed("cancel")) _toggleAlbum();
        break;

      case State.DIALOG:
        if (window.ENGINE.pressed("action")) window.ENGINE.dialog.advance();
        break;

      case State.TRANSITION:
        _actualizarTransicion(dt);
        if (state._esperandoFadeIn && window.ENGINE.fade.done) {
          state._esperandoFadeIn = false;
          state._transicion = null;
          state.mode = State.PLAYING;
        }
        break;

      case State.ALBUM:
        if (window.ENGINE.pressed("cancel")) _toggleAlbum();
        break;

      case State.FINAL:
        if (window.ENGINE.pressed("action")) window.ENGINE.dialog.advance();
        break;

      case State.CREDITS:
        if (window.ENGINE.pressed("cancel") || window.ENGINE.pressed("action")) {
          if (state._creditosOrigen === "title") {
            state.mode = State.TITULO;
            ui.showTitle();
          } else {
            state.mode = State.FINAL;
            ui.showFinal();
          }
        }
        break;
    }
  }

  // ==========================================================================
  // Render (renderHookFn de ENGINE.start, §6.6)
  // ==========================================================================
  const MODOS_CON_MUNDO = {};
  MODOS_CON_MUNDO[State.PLAYING] = true;
  MODOS_CON_MUNDO[State.DIALOG] = true;
  MODOS_CON_MUNDO[State.TRANSITION] = true;
  MODOS_CON_MUNDO[State.ALBUM] = true;
  MODOS_CON_MUNDO[State.FINAL] = true;

  function _spriteDeEntity(e) {
    return e.sprite || NOMBRE_SPRITE_POR_TIPO[e.type] || null;
  }

  // Camanchaca liviana: wash parejo + un par de bandas horizontales a la
  // deriva + viñeta suave hacia los bordes. Barato (pocos fillRect + 1
  // gradiente radial por frame sobre un canvas de 320x180) y deja ver el
  // color real del mundo en vez de un gris plomo uniforme.
  function _dibujarNiebla(ctx, ENGINE) {
    const alphaMax = Math.max(0, Math.min(1, state.fogAlpha));
    if (alphaMax <= 0.004) return; // niebla disipada del todo: nada que dibujar

    const w = ENGINE.VIEW_W, h = ENGINE.VIEW_H;

    ctx.save();

    // Wash base parejo, suave.
    ctx.globalAlpha = alphaMax * 0.55;
    ctx.fillStyle = FOG_COLOR;
    ctx.fillRect(0, 0, w, h);

    // Bandas horizontales que se desplazan lento, como jirones de camanchaca.
    const bandas = 4;
    const altoBanda = h / bandas;
    const desplazo = (state._clock * 0.01) % altoBanda;
    ctx.globalAlpha = alphaMax * 0.35;
    for (let i = -1; i <= bandas; i++) {
      const y = i * altoBanda + desplazo;
      ctx.fillRect(0, y, w, altoBanda * 0.5);
    }

    // Viñeta hacia los bordes: el centro (donde está la acción) queda más limpio.
    const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.62);
    grad.addColorStop(0, "rgba(220,233,240,0)");
    grad.addColorStop(1, FOG_COLOR);
    ctx.globalAlpha = alphaMax * 0.5;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  function _dibujarMundo() {
    const ENGINE = window.ENGINE;
    const map = state.sceneData.map;
    ENGINE.drawTileLayer(map);

    const TILE = ENGINE.TILE;
    const dibujables = [];

    (map.entities || []).forEach(function (e) {
      if (e.type === "recuerdo" && state.hitos[e.hito]) return; // ya recolectado
      const nombreSprite = _spriteDeEntity(e);
      if (!nombreSprite) return;
      const frame = e.type === "recuerdo" ? Math.floor(state._clock / 150) % 4 : Math.floor(state._clock / 400) % 2;
      dibujables.push({
        y: e.y * TILE,
        draw: function () { ENGINE.drawSpriteWorld(nombreSprite, frame, e.x * TILE, e.y * TILE); }
      });
    });

    const nombreSofia = "sofia_" + state.player.facing;
    dibujables.push({
      y: state.player.py + 15,
      draw: function () { ENGINE.drawSpriteWorld(nombreSofia, state.player.animFrame, state.player.px, state.player.py - 4); }
    });

    dibujables.sort(function (a, b) { return a.y - b.y; });
    dibujables.forEach(function (d) { d.draw(); });

    // Niebla / camanchaca (§1.6, §6.6 ítem 5: overlay sobre el mundo, bajo la UI in-canvas)
    const ctx = ENGINE.ctx;
    _dibujarNiebla(ctx, ENGINE);

    // Marca "!" sobre interactuables adyacentes (§6.8) — UI in-canvas, sobre la niebla.
    const frameMarca = Math.floor(state._clock / 300) % 2;
    (map.entities || []).forEach(function (e) {
      if (!_entityEsInteractuable(e)) return;
      const dist = Math.abs(e.x - state.player.tx) + Math.abs(e.y - state.player.ty);
      if (dist <= 1) {
        ENGINE.drawSpriteWorld("marca_interaccion", frameMarca, e.x * TILE + 4, e.y * TILE - 10);
      }
    });

    // Mini-animación de cabina de ascensor durante TRANSITION (§6.10)
    if (state.mode === State.TRANSITION && state._transicion && state._transicion.fase === "cabina") {
      const t = state._transicion.timer / 600;
      const y = 150 - t * 110;
      const frame = Math.floor(state._clock / 150) % 2;
      ctx.save();
      ctx.globalAlpha = 1;
      ENGINE.drawSprite("cabina_ascensor", frame, ENGINE.VIEW_W / 2 - 16, y);
      ctx.restore();
    }
  }

  function _dibujarHUD() {
    const ENGINE = window.ENGINE;
    const ctx = ENGINE.ctx;
    ENGINE.drawSprite("icono_recuerdo", 0, 4, 4);
    ctx.font = "8px monospace";
    ctx.fillStyle = "#e9ede4";
    ctx.fillText(contenido().ui.hudLabel + ": " + state.hitosEncontrados + "/8", 16, 11);
  }

  function renderUI() {
    if (MODOS_CON_MUNDO[state.mode] && state.sceneData) {
      _dibujarMundo();
      _dibujarHUD();
    }
    window.ENGINE.dialog.render();
    window.ENGINE.fade.render();
  }

  // ==========================================================================
  // Boot (§6.13)
  // ==========================================================================
  function _wireTouchControls() {
    if (!dom.touchControls) return;
    const botones = dom.touchControls.querySelectorAll("[data-key]");
    botones.forEach(function (btn) {
      const k = btn.dataset.key;
      const activar = function (ev) {
        ev.preventDefault();
        if (k === "album") { _toggleAlbum(); return; }
        window.ENGINE.setKey(k, true);
      };
      const desactivar = function (ev) {
        ev.preventDefault();
        if (k === "album") return;
        window.ENGINE.setKey(k, false);
      };
      btn.addEventListener("touchstart", activar, { passive: false });
      btn.addEventListener("touchend", desactivar, { passive: false });
      btn.addEventListener("mousedown", activar);
      btn.addEventListener("mouseup", desactivar);
      btn.addEventListener("mouseleave", desactivar);
    });
  }

  function boot() {
    _cachearDom();
    _crearGridAlbum();

    window.ENGINE.init(dom.canvas, {
      palette: window.PALETTE,
      sprites: window.SPRITES,
      maps: window.MAPS
    });

    if (dom.albumClose) dom.albumClose.addEventListener("click", _toggleAlbum);
    if (dom.btnAlbum) dom.btnAlbum.addEventListener("click", _toggleAlbum);
    if (dom.btnVerCreditos) dom.btnVerCreditos.addEventListener("click", function () {
      state._creditosOrigen = "final";
      state.mode = State.CREDITS;
      ui.showCredits();
    });
    if (dom.btnCreditosCerrar) dom.btnCreditosCerrar.addEventListener("click", function () {
      if (state._creditosOrigen === "title") {
        state.mode = State.TITULO;
        ui.showTitle();
      } else {
        state.mode = State.FINAL;
        ui.showFinal();
      }
    });
    if (dom.btnAcercaDe) dom.btnAcercaDe.addEventListener("click", function () {
      state._creditosOrigen = "title";
      state.mode = State.CREDITS;
      ui.showCredits();
    });

    const overlayTitulo = dom.overlayTitle;
    if (overlayTitulo) {
      overlayTitulo.addEventListener("click", function () {
        if (state.mode !== State.TITULO) return;
        // Simula un "tap" de la tecla acción (evita dejar el flag trabado en true).
        window.ENGINE.setKey("action", true);
        setTimeout(function () { window.ENGINE.setKey("action", false); }, 50);
      });
    }

    _wireTouchControls();

    ui.showTitle();
    window.ENGINE.start(update, renderUI);
  }

  window.addEventListener("load", boot);

  return {
    State: State,
    state: state,
    boot: boot,
    update: update,
    renderUI: renderUI,
    loadScene: loadScene,
    interact: interact,
    collectHito: collectHito,
    triggerWarp: triggerWarp,
    ui: ui
  };
})();
