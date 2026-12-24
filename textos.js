// La Leyenda de la Estrella v2 — textos del juego (Ibis, el Escriba del Aire 🪶)
// La enseñanza va velada en la ficción de la antigua Cofradía de Constructores del Valle.

const TEXTOS = {
  titulo: "La Leyenda de la Estrella",
  subtitulo: "El valle espera a su héroe",

  apertura: [
    "Hace cien años, la Estrella Dorada cayó del cielo",
    "y su luz guardó el valle de la sombra.",
    "Anoche la sombra volvió, y el Templo cerró sus puertas.",
    "Busca las tres herramientas de los Constructores",
    "y enciende otra vez la luz."
  ],

  cantero: {
    sin_herramientas: [
      "Acércate, héroe. Soy el Viejo Cantero,",
      "último de la antigua Cofradía de Constructores del Valle.",
      "El Templo guarda la Estrella Dorada, pero su puerta",
      "solo se abre ante quien trae las tres herramientas:",
      "la escuadra, el compás y la plomada.",
      "Están repartidas por el valle: búscalas con calma.",
      "Y escucha la primera enseñanza de mi oficio:",
      "cada quien nace piedra bruta, áspera y sin forma.",
      "Pulirla, golpe a golpe y día a día,",
      "es el trabajo de toda una vida."
    ],
    recordatorio: [
      "¿Ya vuelves, héroe? Aún te faltan herramientas.",
      "Escuadra, compás y plomada: sin las tres,",
      "la puerta del Templo no se abrirá.",
      "La piedra se pule sin prisa, pero sin pausa."
    ]
  },

  mercader: [
    "¡Pasa, pasa! En mi puesto hay de todo un poco.",
    "Toma esta linterna, te hará falta en la cámara oscura.",
    "¿Ves la regla pintada en mi toldo? Es la del Mercado:",
    "el día se reparte en tres partes iguales:",
    "una para el trabajo, una para el descanso",
    "y una para hacer el bien a otros.",
    "Quien mide así su tiempo, nunca llega tarde a sí mismo."
  ],

  nina: {
    sin_herramienta: [
      "Hola. ¿Vienes a ver las flores del Jardín?",
      "Mi abuelo era Constructor y decía:",
      "«Aquí todos nos encontramos en el nivel».",
      "Rey o cantero, en el Jardín nadie está más alto que nadie."
    ],
    con_herramienta: [
      "¡Traes una herramienta de los Constructores!",
      "Entonces ya eres de los que se pulen por dentro.",
      "Toma esta poción, te cuidará en el camino.",
      "Y recuerda: en el nivel, todos somos iguales."
    ]
  },

  guardia: {
    sin_herramientas: [
      "Alto. Soy el guardián de la puerta del Templo.",
      "Sin las tres herramientas de los Constructores",
      "nadie pasa: ni la escuadra, ni el compás, ni la plomada",
      "pueden faltar. Vuelve cuando las traigas todas."
    ],
    con_herramientas: [
      "Escuadra, compás y plomada… Las tres.",
      "Pocos llegan hasta aquí, y menos aún enteros.",
      "Pasa, héroe. Que la luz que buscas",
      "te encuentre ya encendida por dentro."
    ]
  },

  letreros: {
    aldea: "ALDEA DE LA AURORA — Aquí empieza el camino. Los viejos constructores empezaban por las Ruinas: nadie sube a la Torre con las manos vacías.",
    bosque: "BOSQUE SOMBRÍO — La luz duerme más adentro. Ten cuidado.",
    ruinas: "RUINAS DE LOS CONSTRUCTORES — Aquí yacen las piedras que nadie terminó de pulir.",
    jardin: "JARDÍN DEL NIVEL — Aquí todos nos encontramos en el nivel.",
    mercado: "MERCADO DEL VALLE — Reparte tu día: trabajo, descanso y bien a otros.",
    templo: "TEMPLO DE LA ESTRELLA — Solo entra quien trae las tres herramientas."
  },

  herramienta_escuadra: [
    "¡Has encontrado la Escuadra de los Constructores!",
    "Su enseñanza: mide tus acciones antes de darlas,",
    "y trata a cada quien con equidad,",
    "como la escuadra trata a cada piedra: en ángulo recto y sin favor."
  ],

  herramienta_compas: [
    "¡Has encontrado el Compás de los Constructores!",
    "Su enseñanza: traza un círculo alrededor de tus deseos",
    "y no dejes que tus apetitos salgan de él.",
    "Quien se domina a sí mismo, domina su obra."
  ],

  herramienta_plomada: [
    "¡Has encontrado la Plomada de los Constructores!",
    "Su enseñanza: camina derecho, sin desviarte,",
    "con la verdad como vertical.",
    "La plomada no miente: tampoco mientas tú."
  ],

  linterna: [
    "¡Has recibido la Linterna del Mercado!",
    "Su llama es pequeña, pero basta para ver el siguiente paso.",
    "Así es la luz que se busca: primero alumbra por dentro."
  ],

  inscripciones: {
    piedra_perfecta: "«La piedra perfecta no nació perfecta: fue pulida toda una vida.»",
    tres_luces: "«Tres luces menores guardan la cámara: sabiduría para pensar, fuerza para obrar y belleza para terminar.»"
  },

  estrella: [
    "¡Has tomado la Estrella Dorada!",
    "Su luz no viene del cielo: despierta en ti.",
    "El valle respira otra vez."
  ],

  fin: [
    "Fin de la demo",
    "Recuperaste la Estrella y aprendiste el oficio secreto:",
    "rectitud, dominio, verdad, igualdad y tiempo bien medido.",
    "Porque el verdadero templo no es de piedra:",
    "es el que cada quien construye dentro de sí.",
    "La aventura continuará."
  ]
};
