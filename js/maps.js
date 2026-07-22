// js/maps.js
// Mundo de "La Leyenda de Valparaíso: El Tesoro de los Cerros".
// Shape EXACTO segun docs/plan/diseno-juego.md §4 (contrato de mapas) y los
// bocetos ASCII de §4.4. SOLO DATA: no ejecuta logica de juego al cargar.
//
// Coordenadas de entities/warps/spawn estan en TILES (16x16 px), no en pixeles;
// el motor las multiplica por ENGINE.TILE. La colision se deriva SIEMPRE del
// tileset (char -> solid); los warps no colisionan (el jugador entra a su
// tile-ancla y se dispara el warp). Las estaciones de ascensor ("estacion_ascensor",
// sprite 32x32 = 2x2 tiles) marcan su celda "de servicio" (la que no es la
// entrada) como solida en el tilemap; el tile-ancla del warp queda transitable.
//
// Los 8 hitos (Recuerdos Patrimoniales) viven como entities type:"recuerdo"
// con hito:N (1-8), referenciando CONTENT.hitos[String(N)]. Los NPCs/carteles
// referencian CONTENT.npcs[dialogRef]. Tabla de warps: ver docs/plan/diseno-juego.md §4.5.
window.MAPS = {
  tileset: {
  ".": { sprite: "pasto", solid: false },
  "#": { sprite: "muro", solid: true },
  "~": { sprite: "agua", solid: true },
  "=": { sprite: "calle", solid: false },
  "o": { sprite: "adoquin", solid: false },
  "_": { sprite: "vereda", solid: false },
  "E": { sprite: "escalera_v", solid: false },
  "B": { sprite: "baranda", solid: true },
  "T": { sprite: "casa_techo", solid: true },
  "Y": { sprite: "casa_muro_amarillo", solid: true },
  "R": { sprite: "casa_muro_rosado", solid: true },
  "Q": { sprite: "casa_muro_turquesa", solid: true },
  "J": { sprite: "casa_muro_rojo", solid: true },
  "C": { sprite: "casa_muro_celeste", solid: true },
  "G": { sprite: "casa_muro_verde", solid: true },
  "P": { sprite: "casa_puerta", solid: true },
  "V": { sprite: "casa_ventana", solid: true },
  "t": { sprite: "arbol", solid: true },
  "f": { sprite: "flores", solid: false },
  "m": { sprite: "mural_1", solid: true },
  "n": { sprite: "mural_2", solid: true },
  "N": { sprite: "mural_3", solid: true },
  "k": { sprite: "banca", solid: true }
  },

  EL_PLAN: {
    w: 30, h: 20,
    tiles: [
      "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
      "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
      "#BTTT..TTT..######..TTT..TTTB#",
      "#.YPY..RVR..#oooo#..QPQ..JVJ.#",
      "#....f......#oooo#......f....#",
      "#ooooooooootooooooooooooooooo#",
      "#.TTT.TTT.oooooooooo..TTT.TTT#",
      "#.YPY.RVR.oooooooooo..QPQ.JVJ#",
      "#.k..f....oooooooooo....f..k.#",
      "#==========================t=#",
      "#.t.f.t.=...........=....=ft.#",
      "#TTTTTTT=...........=TT.T=T..#",
      "#YPVYPVY=...........=PC.R=R..#",
      "#QQVQQVQ=...........=....=.k.#",
      "#.......=...........=....=f..#",
      "#.......#...........#....=...#",
      "#.TTT.ooooo..t..t.ooooo..#tf.#",
      "#.JPJ.ooooo...TTT.oooooooooo.#",
      "#.TTT..k.f.t..CPC...TTTooooo.#",
      "##YVY###############QPQ#######"
    ],
    entities: [
      {"type":"recuerdo","id":"hito_1","x":14,"y":3,"hito":1},
      {"type":"recuerdo","id":"hito_2","x":15,"y":7,"hito":2},
      {"type":"recuerdo","id":"hito_3","x":9,"y":16,"hito":3},
      {"type":"recuerdo","id":"hito_7","x":4,"y":14,"hito":7},
      {"type":"npc","id":"lustrabotas","x":13,"y":8,"sprite":"npc_lustrabotas","dialogRef":"lustrabotas"},
      {"type":"npc","id":"casera","x":9,"y":10,"sprite":"npc_casera","dialogRef":"casera"},
      {"type":"npc","id":"ascensorista","x":7,"y":16,"sprite":"npc_ascensorista","dialogRef":"ascensorista"},
      {"type":"npc","id":"pescador","x":11,"y":5,"sprite":"npc_lustrabotas","dialogRef":"pescador"},
      {"type":"cartel","id":"cartel_plaza","x":14,"y":9,"dialogRef":"cartel_plaza"},
      {"type":"deco","id":"grua1","x":3,"y":1,"sprite":"grua_puerto"},
      {"type":"deco","id":"faro1","x":26,"y":1,"sprite":"faro"},
      {"type":"deco","id":"farol_plaza1","x":10,"y":8,"sprite":"farol"},
      {"type":"deco","id":"farol_plaza2","x":19,"y":8,"sprite":"farol"},
      {"type":"deco","id":"farol_este","x":28,"y":11,"sprite":"farol"}
    ],
    warps: [
      {"x":8,"y":16,"sprite":"estacion_ascensor","dest":"CERRO_CONCEPCION","destX":13,"destY":15,"label":"Ascensor Concepción"},
      {"x":20,"y":16,"sprite":"estacion_ascensor","dest":"CERRO_ALEGRE","destX":11,"destY":18,"label":"Ascensor Alegre"},
      {"x":25,"y":17,"sprite":"estacion_ascensor","dest":"CERRO_ARTILLERIA","destX":12,"destY":17,"label":"Ascensor Artillería"}
    ],
    spawn: {"x":14,"y":10}
  },

  CERRO_CONCEPCION: {
    w: 30, h: 20,
    tiles: [
      "##############################",
      "#TTT..TTT.ooo..TTT..TTT.TTT..#",
      "#YPV..RPV.ooo..CPV..JPV.GPV..#",
      "#.....TTT.ooo..TTT...........#",
      "#.....QPV......RPV...........#",
      "#............................#",
      "#BBBBBBBBB.....BBBBBBBBBBBBB.#",
      "#.ft.........n...k........f..#",
      "#....t........f.....E...k....#",
      "#oooooooooooooooooooEoooooooo#",
      "#oooooooooooooooooooEoooooooo#",
      "#oooooooooooooooooooEoooooooo#",
      "#oooooooooooooooooooEoooooooo#",
      "#...t........#......E....t...#",
      "#........f...o...f..E........#",
      "#.TTT...............E...TTT..#",
      "#.YPV...............E...QPV..#",
      "#.TTT..TTT..TTT.t........TTT.#",
      "#.RPV..CPCf.GPG.......f..RPR.#",
      "##############################"
    ],
    entities: [
      {"type":"recuerdo","id":"hito_5","x":11,"y":2,"hito":5},
      {"type":"npc","id":"muralista_concepcion","x":10,"y":7,"sprite":"npc_muralista","dialogRef":"muralista"},
      {"type":"cartel","id":"cartel_mirador_concepcion","x":4,"y":9,"dialogRef":"cartel_patrimonio"},
      {"type":"deco","id":"farol_mirador1","x":6,"y":5,"sprite":"farol"},
      {"type":"deco","id":"farol_mirador2","x":22,"y":5,"sprite":"farol"},
      {"type":"deco","id":"farol_barrio","x":19,"y":17,"sprite":"farol"}
    ],
    warps: [
      {"x":13,"y":14,"sprite":"estacion_ascensor","dest":"EL_PLAN","destX":8,"destY":17,"label":"Ascensor Concepción"},
      {"x":20,"y":17,"sprite":null,"dest":"CERRO_BELLAVISTA","destX":5,"destY":17,"label":"Escalera a Bellavista"}
    ],
    spawn: {"x":13,"y":15}
  },

  CERRO_ALEGRE: {
    w: 30, h: 20,
    tiles: [
      "##############################",
      "#TTT.TTT..............TTT.TTT#",
      "#RPV.YPV..............CPV.JPV#",
      "#.........t.......TTT....f...#",
      "#...t..........f..CPC........#",
      "#........TTTTTTTTT...........#",
      "#........QV.....VQ...........#",
      "#........QQ.....QQ...........#",
      "#.....f.............t........#",
      "#.......k.........f..........#",
      "#............................#",
      "#..oooooooooooooooooooooooo..#",
      "#..BBBBBBBBBBBBBBBBBBBBBBBB..#",
      "#....t........TTT.......t....#",
      "#........f....JPJ...f........#",
      "#.TTT.........TTT.TTT...TTT..#",
      "#.YPV......#..QPQ.GPG...RPV..#",
      "#.....t....o........f........#",
      "#....t................f......#",
      "##############################"
    ],
    entities: [
      {"type":"recuerdo","id":"hito_4","x":13,"y":9,"hito":4},
      {"type":"npc","id":"guia_baburizza","x":12,"y":11,"sprite":"npc_ascensorista","dialogRef":"guia_baburizza"},
      {"type":"deco","id":"farol_baburizza","x":13,"y":8,"sprite":"farol"},
      {"type":"deco","id":"farol_sur","x":16,"y":14,"sprite":"farol"}
    ],
    warps: [
      {"x":11,"y":17,"sprite":"estacion_ascensor","dest":"EL_PLAN","destX":20,"destY":17,"label":"Ascensor Alegre"}
    ],
    spawn: {"x":11,"y":18}
  },

  CERRO_ARTILLERIA: {
    w: 30, h: 20,
    tiles: [
      "##############################",
      "#.TTT........TTT........TTT..#",
      "#.YPV........RPV........QPV..#",
      "#......TTT..........TTT......#",
      "#....t.YPY.f.....f..CPC.t....#",
      "#..oooooooooooooooooooooooo..#",
      "#..oooooooooooooooooooooooo..#",
      "#..BBBBBBBBBBBBBBBBBBBBBBBB..#",
      "#...TTT................TTT...#",
      "#...QPQf...............JPJ.t.#",
      "#............................#",
      "#........k.......f...........#",
      "#..............t.............#",
      "#....TTT....TTT....TTT.......#",
      "#....JPV....CPV....GPV.......#",
      "#...........#....f.....TTT...#",
      "#...t.......o..........RPR...#",
      "#....TTT............TTT......#",
      "#....YPY.t......f...GPG......#",
      "##############################"
    ],
    entities: [
      {"type":"recuerdo","id":"hito_6","x":11,"y":9,"hito":6},
      {"type":"npc","id":"guia_artilleria","x":13,"y":10,"sprite":"npc_ascensorista","dialogRef":"guia_artilleria"},
      {"type":"npc","id":"vendedora_alfajores","x":20,"y":9,"sprite":"npc_casera","dialogRef":"vendedora_alfajores"},
      {"type":"deco","id":"farol_artilleria1","x":13,"y":12,"sprite":"farol"},
      {"type":"deco","id":"farol_artilleria2","x":21,"y":11,"sprite":"farol"}
    ],
    warps: [
      {"x":12,"y":16,"sprite":"estacion_ascensor","dest":"EL_PLAN","destX":25,"destY":18,"label":"Ascensor Artillería"}
    ],
    spawn: {"x":12,"y":17}
  },

  CERRO_BELLAVISTA: {
    w: 30, h: 20,
    tiles: [
      "##############################",
      "#..mmmTTmnmnmn.TTNmnNNN.TTnNn#",
      "#.....RP....nn.QP.......YP...#",
      "#............................#",
      "#........mm..mnN...t.f..nn...#",
      "#oooooooooooooooooooooooooooo#",
      "#oooooooooooooooooooooooooooo#",
      "#oooooooooooooooooooooooooooo#",
      "#oooooooooooooooooooooooooooo#",
      "#..k.............TTT....f....#",
      "#.t..............RPR.......t.#",
      "#......TTTTTT................#",
      "#......TQ..QT.......f........#",
      "#......TVPPVT..t.......TTT...#",
      "#......TQ..QT..........JPJ...#",
      "#......TTTTTT................#",
      "#...................TTT......#",
      "#...E.....t.........QPQ..f...#",
      "#.......t.....f..............#",
      "##############################"
    ],
    entities: [
      {"type":"recuerdo","id":"hito_8","x":7,"y":7,"hito":8},
      {"type":"npc","id":"muralista_bellavista","x":11,"y":8,"sprite":"npc_muralista","dialogRef":"muralista"},
      {"type":"npc","id":"vendedora_alfajores_bellavista","x":20,"y":9,"sprite":"npc_casera","dialogRef":"vendedora_alfajores"},
      {"type":"deco","id":"farol_museo1","x":11,"y":3,"sprite":"farol"},
      {"type":"deco","id":"farol_museo2","x":19,"y":10,"sprite":"farol"}
    ],
    warps: [
      {"x":5,"y":18,"sprite":null,"dest":"CERRO_CONCEPCION","destX":20,"destY":18,"label":"Escalera a Concepción"}
    ],
    spawn: {"x":5,"y":17}
  }
};
