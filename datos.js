// La Leyenda de la Estrella — Datos y balance (Salamans, Fuego)
// Solo datos: el motor y los textos viven en otras piezas.
// Unidades: vida y daño en medios corazones; velocidad en casillas por segundo.

const DATOS = {
  heroe: {
    vidaInicialMediosCorazones: 6,      // 3 corazones
    vidaMaximaMediosCorazones: 6,
    danoEspadaGolpes: 1,                // 1 golpe por espadazo
    velocidadCasillasPorSegundo: 3.2,
    enfriamientoEspadaMs: 350,
    invulnerabilidadTrasDanoMs: 800,
    retrocesoAlRecibirDanoCasillas: 0.6
  },

  slime: {
    vidaGolpesDeEspada: 2,
    danoAlHeroeMediosCorazones: 1,      // medio corazón por contacto
    velocidadCasillasPorSegundo: 1.4,
    enfriamientoDanoMs: 800,            // no daña en cada frame de contacto
    porPantalla: {
      aldea: 0,
      bosque: 3,
      lago: 2,
      claro: 4
    }
  },

  items: {
    corazon: {
      curaMediosCorazones: 2,           // 1 corazón entero
      probabilidadAlDerrotarSlime: 0.35,
      soloSiVidaNoLlena: true
    },
    estrella: {
      efecto: "cierre_del_juego",       // al tocarla: victoria y fin
      curaAlRecogerMediosCorazones: 6,  // restaura toda la vida al cerrar
      requiereDerrotarSlimesDelClaro: false
    }
  },

  reglas: {
    alPerderTodaLaVida: {
      reaparecerEn: "aldea",
      vidaAlReaparecerFraccionDelMaximo: 0.5,  // mitad: 3 medios corazones
      conservarEstrella: true,
      enemigosReaparecenAlCambiarDePantalla: true
    },
    danoDeContactoConInvulnerabilidad: false,
    vidaMinimaMediosCorazones: 0,
    vidaNoSuperaElMaximo: true
  }
};
