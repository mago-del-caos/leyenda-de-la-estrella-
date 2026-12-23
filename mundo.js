// La Leyenda de la Estrella — el mundo (Snok, Tierra 🐸)
// Cuatro pantallas de 16×11 en disposición 2×2. Un carácter por tile.
// Leyenda: . pasto · T árbol · W agua · P camino · R roca · C pared · D puerta · F flores
// No pisables: T, W, R, C. Posiciones en (columna, fila), 0–15 y 0–10.
// Nota del centro: el slime de la Aldea que traía el mapa se retiró al integrar,
// porque el balance de Salamans fija la Aldea sin slimes (aldea segura).

const MUNDO = {
  aldea: [
    "TTTTTTTTPPTTTTTT",
    "TF....F.PP..F..T",
    "T.CCCC..PP...FRT",
    "T.CCCC..PP..T..T",
    "T.CDCC..PP.....T",
    "T.......PPPPPPPP",
    "T.......PP.....T",
    "T.F.....PP....TT",
    "T..PPPPPPP..F..T",
    "TR.T..F.PP...F.T",
    "TTTTTTTTTTTTTTTT"
  ],
  bosque: [
    "TTTTTTTTTTTTTTTT",
    "TF...T..PP.....T",
    "T.TT...FPP..T..T",
    "T.T...T.PPF..T.T",
    "T...R...PP.....T",
    "T.T.....PPPPPPPP",
    "T...T.R.PP....FT",
    "T.....F.PP.T...T",
    "T..T..T.PP..RT.T",
    "T....T..PPF...TT",
    "TTTTTTTTPPTTTTTT"
  ],
  lago: [
    "TTTTTTTTTTTTTTTT",
    "T..WWWW...WWWWWT",
    "T.TWWWW..RWWWWWT",
    "T..WWWW...WWWWWT",
    "TPPPPPPPPPWWWWWT",
    "PPPPPPPPP.WWWWWT",
    "T......PP.WWWWWT",
    "T..F...PP.WWWWWT",
    "T.T....PPR..WWWT",
    "T....F.PP..FWWWT",
    "TTTTTTTPPTTTTTTT"
  ],
  claro: [
    "TTTTTTTPPTTTTTTT",
    "T......PP......T",
    "T.TT...PP...T..T",
    "T.....FPPF...T.T",
    "T...F..FF..F...T",
    "PPPPPPPPP......T",
    "T...F..FF..F..TT",
    "T..R..F..F..R..T",
    "T.T..........T.T",
    "T....T.....T...T",
    "TTTTTTTTTTTTTTTT"
  ]
};

// Conexiones borde a borde (verificado: las salidas coinciden en ambas pantallas)
const SALIDAS = {
  aldea:  { norte: "bosque", este: "claro" },
  bosque: { sur: "aldea",    este: "lago" },
  lago:   { oeste: "bosque", sur: "claro" },
  claro:  { oeste: "aldea",  norte: "lago" }
};

// Entidades fijas por pantalla: [columna, fila]
const ENTIDADES = {
  inicioHeroe: { pantalla: "aldea", x: 8, y: 8 },
  sabio:       { pantalla: "aldea", x: 4, y: 5 },
  letreros: [
    { pantalla: "aldea",  x: 7, y: 7, texto: "aldea" },
    { pantalla: "bosque", x: 7, y: 6, texto: "bosque" }
  ],
  slimes: {
    aldea:  [],
    bosque: [[3, 3], [11, 2], [5, 8]],
    lago:   [[3, 8], [11, 8]],
    claro:  [[5, 5], [10, 5], [8, 7]]
  },
  corazon: { pantalla: "bosque", x: 1, y: 1 },
  estrella: { pantalla: "claro", x: 8, y: 4 }
};
