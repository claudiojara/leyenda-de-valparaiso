// js/palette.js
// Paleta de colores del juego (16 colores, índices hex 0-f).
// Contrato: docs/plan/diseno-juego.md §3
// Este archivo SOLO define data. No ejecuta lógica al cargar.
window.PALETTE = {
  // colors[i] corresponde al char hex 'i' en los sprites
  colors: [
    "#0f1a2b", // 0  azul-negro (contornos, sombras profundas)
    "#3b3b58", // 1  gris azulado oscuro (piedra oscura, muros)
    "#8a8fa3", // 2  gris medio (pavimento, cemento)
    "#f4d35e", // 3  amarillo casa / dorado (recuerdo, casa amarilla)
    "#e8a0b4", // 4  rosado casa
    "#5bc8c2", // 5  turquesa casa / blanco-destello frío
    "#c8482f", // 6  rojo teja (chaleco Sofía, casa roja)
    "#e9ede4", // 7  blanco hueso (pared base casa, veredas)
    "#4f8f4a", // 8  verde GB medio (pasto, vegetación)
    "#e07a3c", // 9  naranja (sombra dorada, tejas)
    "#2f6d8c", // a  azul mar profundo
    "#7ec8e3", // b  celeste mar / cielo / casa celeste
    "#8a5a3b", // c  café madera (puertas, rieles, ascensor)
    "#2c6b3f", // d  verde GB oscuro (sombra vegetación)
    "#b8b8c8", // e  gris claro (nieblas, metal claro)
    "#6b4a2f"  // f  café oscuro (troncos, sombras de madera)
  ],
  // Alias semánticos opcionales (para que game.js/engine no usen números mágicos)
  named: {
    outline:      0,
    marHondo:     "a",
    marClaro:     "b",
    pasto:        8,
    dorado:       3,
    rojoTeja:     6,
    blancoHueso:  7,
    nieblaColor:  "e"
  }
};
