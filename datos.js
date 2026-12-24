// La Leyenda de la Estrella v2 — Datos y balance (Salamans, Fuego)
// Solo datos: el motor, el mapa y los textos viven en otras piezas.
// Unidades: vida y daño en medios corazones; velocidad en casillas por segundo;
// radios de luz en casillas. Estructura extendida desde la v1.

const DATOS = {
  version: 2,

  heroe: {
    vidaInicialMediosCorazones: 6,       // 3 corazones
    vidaMaximaInicialMediosCorazones: 6,
    vidaMaximaFinalMediosCorazones: 26,  // 13 corazones, tras los 10 escondidos del mundo completo
    danoEspadaGolpes: 1,   // base; +1 por cada herramienta reunida (escuadra, compás, plomada) — ver atacar() en juego.js
    velocidadCasillasPorSegundo: 3.2,
    enfriamientoEspadaMs: 350,
    invulnerabilidadTrasDanoMs: 800,
    retrocesoAlRecibirDanoCasillas: 0.6,
    pocion: {
      maximoEnInventario: 1,
      curaMediosCorazones: 4,            // 2 corazones
      uso: "tecla_o_boton_propio",
      noUsarConVidaLlena: true
    }
  },

  enemigos: {
    slime: {
      vidaGolpesDeEspada: 2,
      danoAlHeroeMediosCorazones: 1,
      velocidadCasillasPorSegundo: 1.4,
      enfriamientoDanoMs: 800,
      inmuneAlRetroceso: false,
      probabilidadCorazon: 0.35
    },
    murcielago: {
      vidaGolpesDeEspada: 1,
      danoAlHeroeMediosCorazones: 1,
      velocidadCasillasPorSegundo: 2.6,  // rápido, pero menos que el héroe (3.2)
      movimiento: "erratico",
      amplitudErraticaCasillas: 0.8,
      cambioDeDireccionMs: 700,
      enfriamientoDanoMs: 600,
      inmuneAlRetroceso: false,
      probabilidadCorazon: 0.2
    },
    arana: {
      vidaGolpesDeEspada: 3,
      danoAlHeroeMediosCorazones: 2,     // 1 corazón entero
      velocidadCasillasPorSegundo: 0.9,
      enfriamientoDanoMs: 1000,
      inmuneAlRetroceso: false,
      probabilidadCorazon: 0.45
    },
    golem: {
      vidaGolpesDeEspada: 12,
      danoAlHeroeMediosCorazones: 4,     // 2 corazones: hay que esquivarlo
      velocidadCasillasPorSegundo: 0.55,
      enfriamientoDanoMs: 1200,
      inmuneAlRetroceso: true,
      probabilidadCorazon: 0,            // no usa probabilidad: ver botinGarantizado
      botinGarantizado: {
        siInventarioPocionVacio: "pocion",
        siYaLlevaPocion: "corazon"
      }
    }
  },

  // Curva: sur seguro (0), centro nivel slime, norte e interiores duros.
  enemigosPorZona: {
    aldea:     { slime: 0, murcielago: 0, arana: 0, golem: 0 },
    mercado:   { slime: 0, murcielago: 0, arana: 0, golem: 0 },
    jardin:    { slime: 0, murcielago: 0, arana: 0, golem: 0 },
    bosque:    { slime: 3, murcielago: 1, arana: 0, golem: 0 },
    lago:      { slime: 2, murcielago: 0, arana: 0, golem: 0 },
    claro:     { slime: 4, murcielago: 0, arana: 1, golem: 0 },
    ruinas:    { slime: 2, murcielago: 1, arana: 2, golem: 0 },
    cementerio:{ slime: 2, murcielago: 2, arana: 2, golem: 0 },
    cueva:     { slime: 0, murcielago: 4, arana: 2, golem: 0 },
    torre:     { slime: 0, murcielago: 3, arana: 2, golem: 1 },
    templo:    { slime: 0, murcielago: 0, arana: 2, golem: 2 }
  },

  herramientas: {
    escuadra: { zona: "ruinas", requeridaParaTemplo: true },
    compas:   { zona: "cueva",  requeridaParaTemplo: true },
    plomada:  { zona: "torre",  requeridaParaTemplo: true },
    totalRequeridas: 3
  },

  items: {
    corazon: {
      curaMediosCorazones: 2,
      soloSiVidaNoLlena: true
    },
    corazonEscondido: {
      aumentaVidaMaximaMediosCorazones: 2,
      curaAlRecogerMediosCorazones: 2,
      zonas: ["bosque", "cueva", "cementerio", "gruta", "marisma", "cumbre", "faro", "delta", "pozo", "templo"],
      total: 10
      // 6 inicial + 10 x 2 = 26 medios = 13 corazones de vida máxima final
    },
    pocion: {
      curaMediosCorazones: 4,
      maximoEnInventario: 1,
      reglaNinaDelJardin: {
        condicion: "tener_al_menos_1_herramienta_y_no_llevar_pocion",
        entregasMaximas: 3,              // una por herramienta conseguida
        siInventarioLleno: "queda_pendiente_hasta_que_se_use_la_que_lleva"
      }
    },
    linterna: {
      permanente: true,
      radioLuzConLinternaCasillas: 3.5,
      radioLuzSinLinternaCasillas: 1.0,  // la Cueva se ve casi a oscuras
      zonaAfectada: "cueva"
    },
    medallon: {
      radioConLinternaCasillas: 5,     // con medallón, la luz llega más lejos (Salamans)
      radioSinLinternaCasillas: 2.0
    },
    estrella: {
      zona: "templo",
      efecto: "cierre_del_juego",
      restauraTodaLaVida: true,
      requiereHerramientas: 3
    }
  },

  // Los cinco jefes (Salamans, balance de la expansión). Vida en puntos:
  // golpes = techo(vida / daño de espada 1-2-3-4). Ninguna reliquia daña jefes.
  jefes: {
    automata:         { vida: 12, dano: 2, velocidadCasillasPorSegundo: 0.7, enfriamientoDanoMs: 1200 },
    cantero_corrupto: { vida: 18, dano: 2, velocidadCasillasPorSegundo: 0.9, enfriamientoDanoMs: 1200 },
    guardian_sombra:  { vida: 24, dano: 3, velocidadCasillasPorSegundo: 1.6, enfriamientoDanoMs: 1000 },
    esfinge:          { vida: 36, dano: 3, velocidadCasillasPorSegundo: 0.6, enfriamientoDanoMs: 1000 },
    maestro_renegado: { vida: 48, dano: 4, velocidadCasillasPorSegundo: 1.2, enfriamientoDanoMs: 1200 }
  },

  reliquias: {
    gancho:   { alcanceCasillas: 5, aturdeMs: 1000, enfriamientoMs: 2000 },
    bomba:    { danoEnemigos: 2, radioCasillas: 1.6, retardoMs: 1000, enfriamientoMs: 10000 },
    proyectil:{ danoMediosCorazones: 2, velocidadCasillasPorSegundo: 5 }
  },

  reglas: {
    puertaDelTemplo: {
      herramientasRequeridas: ["escuadra", "compas", "plomada"],
      sinLasTres: "cerrada"
    },
    alPerderTodaLaVida: {
      reaparecerEn: "aldea",
      vidaAlReaparecerFraccionDelMaximoActual: 0.5,
      conservarHerramientas: true,
      conservarItems: true,
      conservarCorazonesEscondidos: true
    },
    enemigosReaparecenAlCambiarDePantalla: true,
    danoDeContactoConInvulnerabilidad: false,
    vidaNoSuperaElMaximo: true,
    vidaMinimaMediosCorazones: 0
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = DATOS;
}
