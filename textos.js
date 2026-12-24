// La Leyenda de la Estrella — textos del juego completo (Ibis, el Escriba del Aire 🪶)
// La enseñanza va velada en la ficción de la antigua Cofradía de Constructores del Valle.

const TEXTOS = {
  titulo: "La Leyenda de la Estrella",
  subtitulo: "El valle espera a su héroe",

  // Secuencia de apertura: una pantalla por arreglo, menos de un minuto de lectura.
  historia_intro: [
    [
      "Hubo un tiempo en que el Valle no conocía la noche.",
      "Sobre el Templo ardía la Estrella Dorada,",
      "y su luz llegaba hasta el último rincón."
    ],
    [
      "La guardaba la Cofradía de Constructores:",
      "canteros que levantaban puentes, templos y caminos,",
      "y que antes de pulir la piedra se pulían a sí mismos."
    ],
    [
      "Su mayor obra fue el Templo, y su mayor secreto,",
      "tres herramientas: la escuadra, el compás y la plomada.",
      "Con ellas medían la piedra… y también al hombre."
    ],
    [
      "Pero un Maestro de la Cofradía quiso la luz solo para él.",
      "Robó el fuego de la Estrella y huyó a la sombra.",
      "Desde entonces lo llaman el Maestro Renegado."
    ],
    [
      "La Estrella se apagó. El Templo cerró sus puertas.",
      "Las herramientas se repartieron por el valle,",
      "para que ninguna mano sola volviera a juntarlas."
    ],
    [
      "El Arquitecto dejó a su Autómata guardando las Ruinas.",
      "La Esfinge de la Cantera guarda una pregunta.",
      "Y en el Cementerio duermen los que no terminaron su obra."
    ],
    [
      "Tú eres el aprendiz. Nadie más queda.",
      "Reúne las tres herramientas, cruza el valle entero",
      "y enciende otra vez la luz. El valle te espera."
    ]
  ],

  apertura: [
    "Hace cien años, la Estrella Dorada cayó del cielo",
    "y su luz guardó el valle de la sombra.",
    "Anoche la sombra volvió, y el Templo cerró sus puertas.",
    "Busca las tres herramientas de los Constructores",
    "y enciende otra vez la luz."
  ],

  cantero: {
    sin_herramientas: [
      "Acércate, aprendiz. Soy el Viejo Cantero,",
      "último de la antigua Cofradía de Constructores del Valle.",
      "Conocí al Renegado cuando aún era de los nuestros:",
      "era el más hábil… y el que menos se medía a sí mismo.",
      "El Templo guarda la Estrella apagada, y su puerta solo se abre",
      "ante quien trae las tres herramientas:",
      "la escuadra, el compás y la plomada.",
      "Están repartidas por el valle: la Cantera, el Río,",
      "el Cementerio, el Bosque… Cada zona guarda una parte de la historia.",
      "Y escucha la primera enseñanza de mi oficio:",
      "cada quien nace piedra bruta, áspera y sin forma.",
      "Pulirla, golpe a golpe y día a día,",
      "es el trabajo de toda una vida."
    ],
    recordatorio: [
      "¿Ya vuelves, aprendiz? Aún te faltan herramientas.",
      "Escuadra, compás y plomada: sin las tres,",
      "la puerta del Templo no se abrirá.",
      "La piedra se pule sin prisa, pero sin pausa."
    ],
    con_las_tres: [
      "Las tres… No veía las tres juntas desde antes de la sombra.",
      "Ve al Templo, aprendiz. Y recuerda:",
      "el Renegado no robó una estrella: robó lo que no supo pulir en sí."
    ]
  },

  mercader: [
    "¡Pasa, pasa! En mi puesto hay de todo un poco.",
    "Toma esta linterna, te hará falta en la cámara oscura",
    "y en el Cementerio, donde la noche no se va ni de día.",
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
      "Rey o cantero, en el Jardín nadie está más alto que nadie.",
      "Ni siquiera el Renegado, aunque él creyera otra cosa."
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
      "Sin las tres herramientas de los Constructores nadie pasa:",
      "ni la escuadra, ni el compás, ni la plomada pueden faltar.",
      "El Renegado entró una vez sin medirse. No habrá segunda."
    ],
    con_herramientas: [
      "Escuadra, compás y plomada… Las tres.",
      "Pocos llegan hasta aquí, y menos aún enteros.",
      "Pasa, aprendiz. Que la luz que buscas",
      "te encuentre ya encendida por dentro."
    ]
  },

  letreros: {
    aldea: "ALDEA DE LA AURORA — Aquí empieza el camino. Los viejos constructores empezaban por las Ruinas: nadie sube a la Torre con las manos vacías.",
    bosque: "BOSQUE SOMBRÍO — La luz duerme más adentro. Ten cuidado.",
    ruinas: "RUINAS DE LOS CONSTRUCTORES — Aquí yacen las piedras que nadie terminó de pulir.",
    jardin: "JARDÍN DEL NIVEL — Aquí todos nos encontramos en el nivel.",
    mercado: "MERCADO DEL VALLE — Reparte tu día: trabajo, descanso y bien a otros.",
    templo: "TEMPLO DE LA ESTRELLA — Solo entra quien trae las tres herramientas.",
    cantera: "CANTERA VIEJA — De aquí salió cada piedra del Templo. La Esfinge aún pregunta.",
    rio: "RÍO DE LA PLOMADA — El agua siempre busca su nivel. Aprende de ella.",
    cementerio: "CEMENTERIO DE LOS CONSTRUCTORES — Aquí duermen las obras inconclusas."
  },

  // Hilos de las zonas nuevas
  arquitecto: [
    "Soy solo una voz grabada en la piedra, aprendiz.",
    "Soy el Arquitecto. Levanté el Templo y dejé a mi Autómata",
    "guardando lo que las manos ya no podían guardar.",
    "Si mi obra te ataca, no me odies: cumple su medida.",
    "Demuéstrale que traes la tuya."
  ],

  esfinge: {
    pregunta: [
      "Detente. Soy la Esfinge de la Cantera.",
      "Guardo una sola pregunta, y solo pasa quien la responde:",
      "«¿Qué piedra pesa más: la que cargas en la espalda",
      "o la que llevas dentro sin pulir?»"
    ],
    acierto: [
      "…La de dentro. Lo sabes, entonces.",
      "Pasa, aprendiz. La Cantera es tuya.",
      "Y cuando el Renegado te ofrezca su luz robada,",
      "recuerda cuánto pesaba la suya."
    ],
    fallo: [
      "No. Vuelve cuando hayas cargado ambas.",
      "La Cantera enseña a quien se queda a escuchar."
    ]
  },

  rio: [
    "El río no pelea con la piedra: la pule.",
    "Así trabaja el tiempo sobre quien se deja medir."
  ],

  cementerio: [
    "Aquí duermen los Constructores que no terminaron su obra.",
    "Ninguno se arrepiente de haber empezado.",
    "Solo de haber dejado la piedra a medias."
  ],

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
    "El Renegado no trazó el suyo. Por eso cayó."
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

  jefes: {
    automata: {
      presentacion: [
        "¡ALTO. MEDIDA NO RECONOCIDA!",
        "El Autómata del Arquitecto despierta entre las Ruinas.",
        "«SOLO PASA LA PIEDRA QUE ENCAJA.»"
      ],
      derrota: [
        "«MEDIDA… RECONOCIDA. PASA, APRENDIZ.»",
        "El Autómata se apaga cumpliendo, por fin, su última orden."
      ]
    },
    cantero_corrupto: {
      presentacion: [
        "¿Vienes por la herramienta, aprendiz?",
        "Yo era cantero como tú, hasta que la sombra me pagó mejor.",
        "¡La piedra bruta no necesita pulirse: necesita mandar!"
      ],
      derrota: [
        "No… Mi piedra… nunca la pulí, ¿verdad?",
        "Tómala. Y no termines como yo."
      ]
    },
    guardian_sombra: {
      presentacion: [
        "La sombra del Cementerio se levanta sin rostro.",
        "«SOMOS LOS QUE DEJARON LA OBRA A MEDIAS.»",
        "«QUÉDATE. AQUÍ NADIE TE PIDE TERMINAR NADA.»"
      ],
      derrota: [
        "«ENTONCES… TERMINA TÚ POR NOSOTROS.»",
        "La sombra se disuelve, y el Cementerio por fin descansa."
      ]
    },
    esfinge: {
      presentacion: [
        "La Esfinge de la Cantera se alza sobre la piedra madre.",
        "«RESPONDISTE MI PREGUNTA. AHORA SOSTÉN TU RESPUESTA.»"
      ],
      derrota: [
        "«BIEN PULIDA, APRENDIZ. LA CANTERA TE RECONOCE.»",
        "La Esfinge vuelve a ser piedra, y la piedra, camino."
      ]
    },
    maestro_renegado: {
      presentacion: [
        "Al fin. El aprendiz que reunió lo que yo dispersé.",
        "¿Vienes a devolver la luz a su jaula de piedra?",
        "Yo la liberé: la Estrella debía arder para el más fuerte.",
        "¡Demuestra que mereces tocarla!"
      ],
      derrota: [
        "No… La luz… nunca quiso ser solo mía.",
        "Tómala, aprendiz. Tú te mediste; yo solo me deseé.",
        "Que el Templo te reciba como a mí no pudo."
      ]
    }
  },

  inscripciones: {
    piedra_perfecta: "«La piedra perfecta no nació perfecta: fue pulida toda una vida.»",
    tres_luces: "«Tres luces menores guardan la cámara: sabiduría para pensar, fuerza para obrar y belleza para terminar.»"
  },

  estrella: [
    "¡Has tomado la Estrella Dorada!",
    "Su luz no viene del cielo: despierta en ti.",
    "El valle respira otra vez, y la noche vuelve a ser solo noche."
  ],

  puerta_cerrada: [
    "La puerta del Templo no se mueve.",
    "Su cerradura pide las tres herramientas de los Constructores",
    "y las tres reliquias del valle: el gancho, el medallón y la bomba.",
    "Sin las seis piezas, nadie cruza."
  ],

  reliquia_gancho: [
    "¡Has encontrado el Gancho de Cadena!",
    "Su enseñanza: lo lejano no siempre está lejos;",
    "a veces solo falta tender la mano con paciencia.",
    "Pulsa C o el botón del gancho para aturdir enemigos a distancia."
  ],

  reliquia_medallon: [
    "¡Has encontrado el Medallón del Ojo!",
    "Su enseñanza: quien aprende a mirar, descubre",
    "lo que la piedra escondía: secretos y luz en la sombra.",
    "Los corazones ocultos en la oscuridad ahora se dejan ver."
  ],

  reliquia_bomba: [
    "¡Has encontrado la Bomba Alquímica!",
    "Su enseñanza: hay muros que no se pulen: se rompen,",
    "pero la fuerza sin medida daña también a quien la usa.",
    "Pulsa B o el botón de la bomba. Daña enemigos cercanos; a los jefes, nunca."
  ],

  pescadora: [
    "El río no pelea con la piedra: la pule.",
    "Yo pesco paciencia, que es lo que más abunda y menos se vende.",
    "Si buscas la Cascada, sigue el agua hacia el norte."
  ],

  farero: [
    "Yo guardo una luz pequeña para que otros no se pierdan.",
    "La Estrella era la grande; la mía solo hace lo que puede.",
    "Haz tú lo mismo, aprendiz: alumbra tu tramo."
  ],

  molinera: [
    "El molino no discute con el viento: lo aprovecha.",
    "Moler es pulir despacio, como tu oficio.",
    "Si el grano se resiste, no es enemigo: es maestro."
  ],

  fin: [
    "La Estrella arde otra vez sobre el Templo.",
    "El Autómata descansa, la Esfinge calla, el Cementerio duerme en paz",
    "y el Renegado, por fin, soltó lo que no era suyo.",
    "Aprendiste el oficio secreto de los Constructores:",
    "rectitud, dominio, verdad, igualdad y tiempo bien medido.",
    "Porque el verdadero templo no es de piedra:",
    "es el que cada quien construye dentro de sí.",
    "Fin. El valle espera… y ahora tú lo guardas."
  ]
};
