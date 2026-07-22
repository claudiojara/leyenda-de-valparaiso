// js/engine.js
// Motor agnóstico del juego: loop, input, render, cámara, colisiones, diálogo, fade.
// NO conoce "hitos", "Valparaíso" ni ningún concepto de GAME/CONTENT.
// Contrato: docs/plan/diseno-juego.md §6

window.ENGINE = (function () {
  "use strict";

  // ---- 6.1 Constantes compartidas -----------------------------------------
  const TILE = 16;
  const VIEW_W = 320;
  const VIEW_H = 180;
  const FPS = 60;
  const DT = 1000 / 60;

  // Sprite de fallback (rectángulo magenta) para cuando falta un sprite/frame.
  const SPRITE_FALTANTE = "__faltante__";

  let ctx = null;
  let canvas = null;
  let data = { palette: null, sprites: null, maps: null };
  let cache = {}; // cache[nombre][frameIndex] = canvas offscreen

  // -------------------------------------------------------------------------
  // Input
  // -------------------------------------------------------------------------
  const keys = { up: false, down: false, left: false, right: false, action: false, cancel: false };
  // Para edge-detect: guarda qué acciones se "consumieron" ya en este flanco.
  const _pressedEdge = { action: false, cancel: false };
  const _prevDown = { action: false, cancel: false };

  const MAPA_TECLAS = {
    ArrowUp: "up", KeyW: "up",
    ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left",
    ArrowRight: "right", KeyD: "right",
    KeyZ: "action", Space: "action", Enter: "action",
    KeyX: "cancel", Escape: "cancel"
  };

  const TECLAS_QUE_BLOQUEAN_SCROLL = new Set([
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyW", "KeyA", "KeyS", "KeyD"
  ]);

  function _onKeyDown(e) {
    const accion = MAPA_TECLAS[e.code];
    if (accion) {
      keys[accion] = true;
    }
    if (TECLAS_QUE_BLOQUEAN_SCROLL.has(e.code)) {
      e.preventDefault();
    }
  }

  function _onKeyUp(e) {
    const accion = MAPA_TECLAS[e.code];
    if (accion) {
      keys[accion] = false;
    }
  }

  function _actualizarEdges() {
    // action/cancel se marcan "pressed" en el flanco de subida (false->true)
    _pressedEdge.action = keys.action && !_prevDown.action;
    _pressedEdge.cancel = keys.cancel && !_prevDown.cancel;
    _prevDown.action = keys.action;
    _prevDown.cancel = keys.cancel;
  }

  // Edge-detect que además CONSUME el evento (para no disparar dos veces).
  function pressed(accion) {
    if (accion === "action" && _pressedEdge.action) {
      _pressedEdge.action = false;
      return true;
    }
    if (accion === "cancel" && _pressedEdge.cancel) {
      _pressedEdge.cancel = false;
      return true;
    }
    return false;
  }

  function _initInput() {
    window.addEventListener("keydown", _onKeyDown);
    window.addEventListener("keyup", _onKeyUp);
  }

  // API para controles táctiles (botones HTML): setean/limpian los mismos flags.
  function setKey(accion, valor) {
    if (Object.prototype.hasOwnProperty.call(keys, accion)) {
      keys[accion] = !!valor;
    }
  }

  // -------------------------------------------------------------------------
  // 6.4 Cache de sprites (pre-rasterizado a canvas offscreen)
  // -------------------------------------------------------------------------
  function _crearSpriteFaltante() {
    // Rectángulo magenta 16x16 como placeholder robusto ante datos faltantes.
    const off = document.createElement("canvas");
    off.width = TILE;
    off.height = TILE;
    const c = off.getContext("2d");
    c.fillStyle = "#ff00ff";
    c.fillRect(0, 0, TILE, TILE);
    c.strokeStyle = "#000000";
    c.strokeRect(0.5, 0.5, TILE - 1, TILE - 1);
    return off;
  }

  function buildSpriteCache() {
    cache = {};
    cache[SPRITE_FALTANTE] = [_crearSpriteFaltante()];

    const sprites = data.sprites || {};
    const colores = (data.palette && data.palette.colors) || [];

    for (const nombre in sprites) {
      if (!Object.prototype.hasOwnProperty.call(sprites, nombre)) continue;
      const spr = sprites[nombre];
      if (!spr || !spr.frames || !Array.isArray(spr.frames) || spr.frames.length < 1) {
        console.error("[ENGINE] sprite inválido (sin frames): " + nombre);
        continue;
      }
      const w = spr.w, h = spr.h;
      if (typeof w !== "number" || typeof h !== "number") {
        console.error("[ENGINE] sprite inválido (w/h faltante): " + nombre);
        continue;
      }

      const framesCache = [];
      let valido = true;

      spr.frames.forEach(function (frame, idxFrame) {
        if (!Array.isArray(frame) || frame.length !== h) {
          console.error("[ENGINE] sprite '" + nombre + "' frame " + idxFrame + ": esperaba " + h + " filas, tiene " + (frame ? frame.length : 0));
          valido = false;
          return;
        }
        for (let fila = 0; fila < frame.length; fila++) {
          if (typeof frame[fila] !== "string" || frame[fila].length !== w) {
            console.error("[ENGINE] sprite '" + nombre + "' frame " + idxFrame + " fila " + fila + ": esperaba " + w + " chars, tiene " + (frame[fila] ? frame[fila].length : 0));
            valido = false;
          }
        }
      });

      if (!valido) continue;

      spr.frames.forEach(function (frame) {
        const off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        const c = off.getContext("2d");
        for (let y = 0; y < h; y++) {
          const fila = frame[y];
          for (let x = 0; x < w; x++) {
            const ch = fila[x];
            if (ch === "." || ch === undefined) continue;
            const idx = parseInt(ch, 16);
            const color = colores[idx];
            if (color === undefined) {
              console.error("[ENGINE] sprite '" + nombre + "' usa índice de color inválido: '" + ch + "'");
              continue;
            }
            c.fillStyle = color;
            c.fillRect(x, y, 1, 1);
          }
        }
        framesCache.push(off);
      });

      cache[nombre] = framesCache;
    }
  }

  // Devuelve el frame cacheado, o el placeholder magenta si no existe.
  function _obtenerFrame(nombre, frame) {
    const frames = cache[nombre];
    if (!frames || !frames.length) {
      return cache[SPRITE_FALTANTE][0];
    }
    const idx = ((frame % frames.length) + frames.length) % frames.length;
    return frames[idx] || frames[0];
  }

  function drawSprite(nombre, frame, sx, sy) {
    const img = _obtenerFrame(nombre, frame || 0);
    ctx.drawImage(img, sx | 0, sy | 0);
  }

  function drawSpriteWorld(nombre, frame, wx, wy) {
    drawSprite(nombre, frame, wx - camera.x, wy - camera.y);
  }

  // -------------------------------------------------------------------------
  // 6.5 Cámara
  // -------------------------------------------------------------------------
  const camera = {
    x: 0,
    y: 0,
    follow: function (px, py, mapW, mapH) {
      let camX = px - VIEW_W / 2;
      let camY = py - VIEW_H / 2;

      const maxX = mapW * TILE - VIEW_W;
      const maxY = mapH * TILE - VIEW_H;

      if (maxX <= 0) {
        camX = maxX / 2;
      } else {
        camX = Math.max(0, Math.min(camX, maxX));
      }
      if (maxY <= 0) {
        camY = maxY / 2;
      } else {
        camY = Math.max(0, Math.min(camY, maxY));
      }

      this.x = camX | 0;
      this.y = camY | 0;
    }
  };

  // -------------------------------------------------------------------------
  // Carga de datos de escena + colisión derivada del tileset (§4.2, §6.7)
  // -------------------------------------------------------------------------
  function loadSceneData(sceneKey) {
    const maps = data.maps || {};
    const map = maps[sceneKey];
    if (!map) {
      console.error("[ENGINE] escena no encontrada en MAPS: " + sceneKey);
      return null;
    }
    const tileset = maps.tileset || {};

    if (!Array.isArray(map.tiles) || map.tiles.length !== map.h) {
      console.error("[ENGINE] escena '" + sceneKey + "': tiles.length (" + (map.tiles ? map.tiles.length : 0) + ") != h (" + map.h + ")");
    }
    map.tiles.forEach(function (fila, y) {
      if (typeof fila !== "string" || fila.length !== map.w) {
        console.error("[ENGINE] escena '" + sceneKey + "' fila " + y + ": esperaba " + map.w + " chars, tiene " + (fila ? fila.length : 0));
      }
    });

    const collisionGrid = [];
    for (let y = 0; y < map.h; y++) {
      const fila = map.tiles[y] || "";
      const filaSolida = [];
      for (let x = 0; x < map.w; x++) {
        const ch = fila[x];
        const def = tileset[ch];
        if (!def) {
          if (ch !== undefined) {
            console.error("[ENGINE] escena '" + sceneKey + "': char de tile sin definición en tileset: '" + ch + "' en (" + x + "," + y + ")");
          }
          filaSolida.push(false);
        } else {
          filaSolida.push(!!def.solid);
        }
      }
      collisionGrid.push(filaSolida);
    }

    // Capa adicional de colisión por entities sólidas (árboles, bancas, etc.)
    // El motor no sabe qué sprites "son sólidos"; game.js puede marcar
    // manualmente celdas extra si lo necesita vía ENGINE.marcarSolido.
    return { map: map, collisionGrid: collisionGrid };
  }

  function solidAt(grid, tx, ty) {
    if (!grid || ty < 0 || ty >= grid.length) return true; // fuera de mapa = sólido
    const fila = grid[ty];
    if (!fila || tx < 0 || tx >= fila.length) return true;
    return !!fila[tx];
  }

  function marcarSolido(grid, tx, ty, valor) {
    if (grid && grid[ty] && tx >= 0 && tx < grid[ty].length) {
      grid[ty][tx] = valor !== false;
    }
  }

  // -------------------------------------------------------------------------
  // 6.6 Render de capa de tiles
  // -------------------------------------------------------------------------
  function drawTileLayer(map) {
    if (!map) return;
    const maps = data.maps || {};
    const tileset = maps.tileset || {};

    const desdeX = Math.max(0, Math.floor(camera.x / TILE) - 1);
    const desdeY = Math.max(0, Math.floor(camera.y / TILE) - 1);
    const hastaX = Math.min(map.w - 1, Math.ceil((camera.x + VIEW_W) / TILE) + 1);
    const hastaY = Math.min(map.h - 1, Math.ceil((camera.y + VIEW_H) / TILE) + 1);

    for (let y = desdeY; y <= hastaY; y++) {
      const fila = map.tiles[y] || "";
      for (let x = desdeX; x <= hastaX; x++) {
        const ch = fila[x];
        const def = tileset[ch];
        const nombreSprite = def ? def.sprite : null;
        if (!nombreSprite) continue; // vacío/pasto-por-defecto: nada que pintar
        // Tiles animados (frames>1): usar el reloj de animación global simple.
        const frames = cache[nombreSprite];
        const frame = frames && frames.length > 1 ? _frameAnimTile : 0;
        drawSpriteWorld(nombreSprite, frame, x * TILE, y * TILE);
      }
    }
  }

  // Reloj compartido simple para animar tiles (agua, niebla) sin que game.js
  // tenga que administrarlo.
  let _frameAnimTile = 0;
  let _accAnimTile = 0;
  const ANIM_TILE_MS = 300;

  // -------------------------------------------------------------------------
  // 6.9 Sistema de diálogo
  // -------------------------------------------------------------------------
  const dialog = {
    active: false,
    lines: [],
    lineIdx: 0,
    charsShown: 0,
    speed: 2, // chars por paso fijo
    onClose: null,
    cursorFrame: 0,
    _accCursor: 0,

    open: function (lines, onClose) {
      this.active = true;
      this.lines = Array.isArray(lines) ? lines : [];
      this.lineIdx = 0;
      this.charsShown = 0;
      this.onClose = typeof onClose === "function" ? onClose : null;
    },

    _lineaActual: function () {
      return this.lines[this.lineIdx] || { speaker: "", text: "" };
    },

    _lineaCompleta: function () {
      return this.charsShown >= this._lineaActual().text.length;
    },

    advance: function () {
      if (!this.active) return;
      if (!this._lineaCompleta()) {
        // Completar la línea al instante.
        this.charsShown = this._lineaActual().text.length;
        return;
      }
      // Avanzar a la siguiente línea o cerrar.
      this.lineIdx++;
      this.charsShown = 0;
      if (this.lineIdx >= this.lines.length) {
        const cb = this.onClose;
        this.active = false;
        this.lines = [];
        this.lineIdx = 0;
        this.onClose = null;
        if (cb) cb();
      }
    },

    update: function (dt) {
      if (!this.active) return;
      if (!this._lineaCompleta()) {
        this.charsShown += this.speed;
        const max = this._lineaActual().text.length;
        if (this.charsShown > max) this.charsShown = max;
      }
      this._accCursor += dt;
      if (this._accCursor > 400) {
        this._accCursor = 0;
        this.cursorFrame = this.cursorFrame ? 0 : 1;
      }
    },

    render: function () {
      if (!this.active) return;
      const colores = (data.palette && data.palette.colors) || [];
      const colorFondo = colores[0] || "#0f1a2b";
      const colorBorde = colores[7] || "#e9ede4";
      const colorTexto = colores[7] || "#e9ede4";

      const alto = 48;
      const y0 = VIEW_H - alto;

      ctx.fillStyle = colorFondo;
      ctx.fillRect(0, y0, VIEW_W, alto);
      ctx.strokeStyle = colorBorde;
      ctx.lineWidth = 1;
      ctx.strokeRect(1.5, y0 + 1.5, VIEW_W - 3, alto - 3);

      const linea = this._lineaActual();
      let yTexto = y0 + 8;

      if (linea.speaker) {
        ctx.fillStyle = colorBorde;
        ctx.fillRect(4, y0 - 10, Math.max(24, linea.speaker.length * 6 + 8), 11);
        ctx.fillStyle = colorFondo;
        ctx.font = "8px monospace";
        ctx.fillText(_etiquetaSpeaker(linea.speaker), 8, y0 - 1);
      }

      ctx.fillStyle = colorTexto;
      ctx.font = "8px monospace";
      const textoVisible = (linea.text || "").slice(0, this.charsShown);
      _dibujarTextoConSaltos(textoVisible, 8, yTexto, VIEW_W - 16, 10);

      if (this._lineaCompleta()) {
        // Indicador ▼ parpadeante usando el sprite 'cursor' si existe.
        if (this.cursorFrame === 1) {
          const frames = cache["cursor"];
          if (frames && frames.length) {
            drawSprite("cursor", 0, VIEW_W - 16, y0 + alto - 12);
          } else {
            ctx.fillStyle = colorTexto;
            ctx.fillText("v", VIEW_W - 14, y0 + alto - 4);
          }
        }
      }
    }
  };

  function _etiquetaSpeaker(speaker) {
    const nombres = { gato: "Michi", sofia: "Sofía", npc: "???", narrador: "" };
    return Object.prototype.hasOwnProperty.call(nombres, speaker) ? nombres[speaker] : speaker;
  }

  function _dibujarTextoConSaltos(texto, x, y, maxAncho, alturaLinea) {
    if (!texto) return;
    const palabras = texto.split(" ");
    let linea = "";
    let cy = y;
    for (let i = 0; i < palabras.length; i++) {
      const prueba = linea ? linea + " " + palabras[i] : palabras[i];
      if (ctx.measureText(prueba).width > maxAncho && linea) {
        ctx.fillText(linea, x, cy);
        linea = palabras[i];
        cy += alturaLinea;
      } else {
        linea = prueba;
      }
    }
    if (linea) ctx.fillText(linea, x, cy);
  }

  // -------------------------------------------------------------------------
  // Fades
  // -------------------------------------------------------------------------
  const fade = {
    alpha: 0,
    _desde: 0,
    _hasta: 0,
    _duracion: 0,
    _transcurrido: 0,
    _animando: false,
    done: true,

    to: function (alphaObjetivo, ms) {
      this._desde = this.alpha;
      this._hasta = alphaObjetivo;
      this._duracion = Math.max(1, ms || 250);
      this._transcurrido = 0;
      this._animando = true;
      this.done = false;
    },

    update: function (dt) {
      if (!this._animando) return;
      this._transcurrido += dt;
      const t = Math.min(1, this._transcurrido / this._duracion);
      this.alpha = this._desde + (this._hasta - this._desde) * t;
      if (t >= 1) {
        this._animando = false;
        this.done = true;
      }
    },

    render: function () {
      if (this.alpha <= 0) return;
      ctx.fillStyle = "#000000";
      ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }
  };

  // -------------------------------------------------------------------------
  // Init / validación de data
  // -------------------------------------------------------------------------
  function init(canvasEl, opciones) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    data.palette = (opciones && opciones.palette) || window.PALETTE || { colors: [] };
    data.sprites = (opciones && opciones.sprites) || window.SPRITES || {};
    data.maps = (opciones && opciones.maps) || window.MAPS || {};

    if (!data.palette.colors || data.palette.colors.length !== 16) {
      console.error("[ENGINE] PALETTE.colors debe tener exactamente 16 entradas. Tiene: " + (data.palette.colors ? data.palette.colors.length : 0));
    }

    buildSpriteCache();
    _initInput();
  }

  // -------------------------------------------------------------------------
  // Loop principal (§6.2)
  // -------------------------------------------------------------------------
  let _updateFn = null;
  let _renderHookFn = null;
  let _last = 0;
  let _acc = 0;

  function _frame(now) {
    _acc += now - _last;
    _last = now;
    if (_acc > 250) _acc = 250; // evita espiral de la muerte

    while (_acc >= DT) {
      _actualizarEdges();
      if (_updateFn) _updateFn(DT);
      dialog.update(DT);
      fade.update(DT);
      _accAnimTile += DT;
      if (_accAnimTile >= ANIM_TILE_MS) {
        _accAnimTile = 0;
        _frameAnimTile = (_frameAnimTile + 1) % 4;
      }
      _acc -= DT;
    }

    render();
    if (_renderHookFn) _renderHookFn();

    requestAnimationFrame(_frame);
  }

  function start(updateFn, renderHookFn) {
    _updateFn = updateFn;
    _renderHookFn = renderHookFn;
    _last = performance.now();
    _acc = 0;
    requestAnimationFrame(_frame);
  }

  // -------------------------------------------------------------------------
  // Render general (el orden fino de entities/jugador lo decide game.js
  // a través de renderHookFn + drawSpriteWorld; acá se resuelve fondo/tiles).
  // -------------------------------------------------------------------------
  function render() {
    if (!ctx) return;
    const colores = (data.palette && data.palette.colors) || [];
    ctx.fillStyle = colores[10] || colores["a"] || "#2f6d8c"; // marHondo
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  return {
    TILE: TILE,
    VIEW_W: VIEW_W,
    VIEW_H: VIEW_H,
    FPS: FPS,
    DT: DT,

    keys: keys,
    pressed: pressed,
    setKey: setKey,

    init: init,
    start: start,
    buildSpriteCache: buildSpriteCache,
    loadSceneData: loadSceneData,
    solidAt: solidAt,
    marcarSolido: marcarSolido,

    camera: camera,
    drawSprite: drawSprite,
    drawSpriteWorld: drawSpriteWorld,
    drawTileLayer: drawTileLayer,

    dialog: dialog,
    fade: fade,

    render: render,

    get ctx() { return ctx; }
  };
})();
