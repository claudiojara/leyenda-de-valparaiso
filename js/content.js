// js/content.js
// Contenido educativo de "La Leyenda de Valparaíso: El Tesoro de los Cerros".
// Shape EXACTO según docs/plan/diseno-juego.md §5. Textos volcados desde
// docs/plan/contenido-hitos.md. Créditos de fotos desde docs/plan/imagenes.md.
//
// Sin ES modules: este archivo solo define window.CONTENT (data pura).

window.CONTENT = {
  // ------------------------------------------------------------------
  // Cutscene de introducción (pantalla TITULO -> INTRO)
  // ------------------------------------------------------------------
  intro: [
    { speaker: "narrador", text: `La niebla espesa y gris cubre Valparaíso.` },
    { speaker: "narrador", text: `Se oyen gaviotas lejanas y el silbido de un barco...` },
    { speaker: "narrador", text: `Un gato atigrado con pañuelo de marino salta sobre un adoquín.` },
    { speaker: "gato", text: `Miau... ¿pero qué es esta cuestión?` },
    { speaker: "gato", text: `¡La camanchaca del olvido se comió media ciudad!` },
    { speaker: "gato", text: `Yo soy el gato más porteño de todo Valparaíso, ¿ya?` },
    { speaker: "gato", text: `Conozco cada escalera, cada ascensor, cada gato de este cerro...` },
    { speaker: "gato", text: `...y esta niebla se está tragando los recuerdos de mi puerto.` },
    { speaker: "gato", text: `Oye, tú. Sí, tú, Sofía.` },
    { speaker: "gato", text: `Necesito una mano, o mejor dicho, ocho patitas de ayuda.` },
    { speaker: "gato", text: `Se perdieron 8 Recuerdos Patrimoniales por los cerros...` },
    { speaker: "gato", text: `...escondidos bajo esta niebla injusta.` },
    { speaker: "gato", text: `Sin ellos, Valparaíso se va a olvidar de sí mismo.` },
    { speaker: "gato", text: `Y eso, mijita, NO lo voy a permitir.` },
    { speaker: "gato", text: `Tu misión: recorrer el plan y los cerros, encontrar cada Recuerdo...` },
    { speaker: "gato", text: `...y devolverle la memoria a esta ciudad loca y hermosa.` },
    { speaker: "gato", text: `¿Fácil? Para nada. ¿Vale la pena? Total.` },
    { speaker: "gato", text: `Dale, sígueme, que la neblina no se va a disipar sola.` },
    { speaker: "narrador", text: `Recupera los 8 Recuerdos Patrimoniales para disipar la niebla.` }
  ],

  // ------------------------------------------------------------------
  // Datos de cada hito (1..8). La CLAVE es el número de hito como string.
  // ------------------------------------------------------------------
  hitos: {
    "1": {
      id: "muelle-prat",
      nombre: "Muelle Prat",
      pista: `El primer recuerdo brilla al final del muelle. ¡Acércate y aprieta Z!`,
      dialogo: [
        { speaker: "gato", text: `¡Aquí está, en el borde mismo del mar!` },
        { speaker: "gato", text: `Este muelle vio zarpar barcos y marineros de medio mundo.` },
        { speaker: "gato", text: `Y hasta a mí, cuando me hice el rana aquí en la bahía.` },
        { speaker: "gato", text: `Miau, qué recuerdos...` },
        { speaker: "gato", text: `Este pedacito de madera y fierro es la puerta de entrada de todo Valparaíso.` },
        { speaker: "gato", text: `Se lo merece el respeto, pu.` }
      ],
      album: {
        foto: "assets/patrimonio/muelle-prat.jpg",
        titulo: "Muelle Prat",
        texto: `El Muelle Prat es el corazón portuario de Valparaíso, el punto donde la ciudad se asoma directamente al Océano Pacífico. La estructura actual, de fierro, fue habilitada en 1893, reemplazando al antiguo Muelle Fiscal de madera que sirvió a los pasajeros desde la década de 1870. Ubicado frente a la Plaza Sotomayor, este muelle fue durante décadas el lugar donde llegaban y partían los barcos que hicieron de Valparaíso el puerto más importante del Pacífico sudamericano antes de la apertura del Canal de Panamá. Hoy sigue cumpliendo su rol social: de aquí zarpan las lanchas que recorren la bahía y desde aquí se puede observar de cerca el trabajo diario del puerto.`,
        sabiasQue: `¿Sabías que antes de 1914 (año en que se inauguró el Canal de Panamá), casi todos los barcos que viajaban entre el Atlántico y el Pacífico tenían que pasar obligatoriamente por el estrecho de Magallanes y hacer escala en Valparaíso? Eso convirtió a este muelle en una de las puertas marítimas más transitadas de Sudamérica.`,
        fuente: `Foto: Dario Alpern — Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Muelle_Prat,_Puerto_de_Valpara%C3%ADso_2.jpg)`
      }
    },
    "2": {
      id: "plaza-sotomayor",
      nombre: "Plaza Sotomayor",
      pista: `Busca la plaza donde un capitán de bronce mira siempre al mar, custodiando a sus compañeros que duermen bajo tierra.`,
      dialogo: [
        { speaker: "gato", text: `Ah, esta plaza. Aquí me paro todos los 21 de mayo a ver el desfile.` },
        { speaker: "gato", text: `Muy digno, muy elegante.` },
        { speaker: "gato", text: `El monumento de arriba es al Capitán Prat y a los marinos de Iquique.` },
        { speaker: "gato", text: `Unos héroes de verdad, no como esos gatos que se hacen los valientes...` },
        { speaker: "gato", text: `...con los perros del vecino.` },
        { speaker: "gato", text: `Saluda con respeto, cabro.` }
      ],
      album: {
        foto: "assets/patrimonio/plaza-sotomayor.jpg",
        titulo: "Plaza Sotomayor y Monumento a los Héroes de Iquique",
        texto: `La Plaza Sotomayor es el corazón cívico e histórico de Valparaíso. En su centro se levanta el Monumento a los Héroes de Iquique, inaugurado el 21 de mayo de 1886 en memoria del Combate Naval de Iquique, ocurrido exactamente siete años antes, durante la Guerra del Pacífico. Bajo el monumento descansa una cripta con los restos de los marinos caídos en esa batalla, entre ellos el Capitán Arturo Prat, cuya estatua corona la obra. Rodeada de edificios históricos como la Intendencia y la ex Comandancia en Jefe de la Armada, esta plaza sigue siendo el lugar donde Valparaíso celebra sus fechas más importantes.`,
        sabiasQue: `¿Sabías que el monumento fue financiado por "suscripción popular"? Es decir, con aportes voluntarios de la propia gente de Chile, que quiso pagar de su bolsillo un homenaje a los héroes de Iquique.`,
        fuente: `Foto: Rjcastillo — Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Plaza_Sotomayor,_Valpara%C3%ADso.jpg)`
      }
    },
    "3": {
      id: "ascensor-concepcion",
      nombre: "Ascensor Concepción",
      pista: `El más viejito de todos mis ascensores, el abuelo con más de 140 años, todavía sube gente junto al reloj del plan.`,
      dialogo: [
        { speaker: "gato", text: `¡Miau, este es el abuelo de todos los ascensores de Valpo!` },
        { speaker: "gato", text: `Empezó a subir gente en 1883, cuando ni mi tatarabuelo gato existía.` },
        { speaker: "gato", text: `Antes iba a vapor, imagínate el ruido.` },
        { speaker: "gato", text: `Y todavía sigue subiendo y bajando, tranquilo, sin quejarse.` },
        { speaker: "gato", text: `Ojalá yo tuviera esa resistencia para subir tantas escaleras.` }
      ],
      album: {
        foto: "assets/patrimonio/ascensor-concepcion.jpg",
        titulo: "Ascensor Concepción (1883)",
        texto: `El Ascensor Concepción es el más antiguo de los emblemáticos funiculares de Valparaíso: fue inaugurado el 1 de diciembre de 1883. Al principio funcionaba con una máquina a vapor y carros de madera, tecnología que después fue reemplazada por electricidad y carros metálicos. Conecta la calle Prat, en pleno centro financiero de la ciudad, con el Paseo Gervasoni, en el Cerro Concepción, uno de los barrios donde se instalaron los primeros inmigrantes europeos de Valparaíso. En 1998 fue declarado Monumento Histórico Nacional por representar el desarrollo urbano e industrial de la ciudad.`,
        sabiasQue: `¿Sabías que los ascensores de Valparaíso no son ascensores verticales como los de un edificio, sino funiculares? Son dos carros que suben y bajan al mismo tiempo por rieles inclinados, unidos por un cable, de manera que el peso de uno ayuda a mover al otro.`,
        fuente: `Foto: Nereidas — Wikimedia Commons, CC BY-SA 3.0 (https://commons.wikimedia.org/wiki/File:Ascensor_Concepci%C3%B3n,_Valpara%C3%ADso_-_ambos_carros.JPG)`
      }
    },
    "4": {
      id: "palacio-baburizza",
      nombre: "Palacio Baburizza",
      pista: `En el cerro de los inmigrantes croatas hay un palacio con torreta que hoy guarda cuadros en vez de fiestas.`,
      dialogo: [
        { speaker: "gato", text: `Mira nomás qué palacio más elegante, con su torrecita y todo.` },
        { speaker: "gato", text: `Aquí vivía un empresario croata que se hizo rico con el salitre...` },
        { speaker: "gato", text: `...y se compró la casa más bonita del cerro.` },
        { speaker: "gato", text: `Ahora en vez de fiestas hay cuadros de museo.` },
        { speaker: "gato", text: `Yo también quiero un palacio así, pero con más rasguñadores.` }
      ],
      album: {
        foto: "assets/patrimonio/palacio-baburizza.jpg",
        titulo: "Palacio Baburizza y Paseo Yugoslavo",
        texto: `El Palacio Baburizza es uno de los edificios más elegantes del Cerro Alegre. Fue construido en 1916 por los arquitectos italianos Arnaldo Barison y Renato Schiavon, en un estilo que mezcla el art nouveau con influencias venecianas. En 1925 lo compró el empresario croata Pascual Baburizza, dedicado al negocio del salitre, quien le dio su nombre actual. Está ubicado en el Paseo Yugoslavo, llamado así por la numerosa comunidad de inmigrantes croatas que se instaló en este cerro a fines del siglo XIX. Desde 1971 el palacio alberga el Museo Municipal de Bellas Artes, y desde 1979 es Monumento Nacional.`,
        sabiasQue: `¿Sabías que muchos apellidos croatas que hoy son comunes en Chile (como Baburizza) llegaron a Valparaíso durante la fiebre del salitre? Cientos de familias de la costa dálmata, entonces parte del Imperio Austrohúngaro, emigraron a Chile buscando nuevas oportunidades.`,
        fuente: `Foto: FcaSeFi — Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Palacio_Baburizza,_Valpara%C3%ADso.jpg)`
      }
    },
    "5": {
      id: "paseo-gervasoni",
      nombre: "Paseo Gervasoni",
      pista: `Camina por el cerro donde vivían los ingleses y los italianos, entre casas con jardín y una vista que corta la respiración.`,
      dialogo: [
        { speaker: "gato", text: `Esto sí que es un mirador de lujo, oye.` },
        { speaker: "gato", text: `Antes aquí había un fuerte que nunca disparó ni un tiro...` },
        { speaker: "gato", text: `...y después llegaron ingleses e italianos a construir casitas con jardín.` },
        { speaker: "gato", text: `Ahora es puro turista sacándose fotos.` },
        { speaker: "gato", text: `Y yo posando gratis, que conste.` }
      ],
      album: {
        foto: "assets/patrimonio/paseo-gervasoni.jpg",
        titulo: "Paseo Gervasoni y Paseo Atkinson",
        texto: `Los paseos Gervasoni y Atkinson, en el Cerro Concepción, son dos de los miradores más emblemáticos de Valparaíso. El Paseo Gervasoni se levanta sobre lo que fue el antiguo Fuerte Concepción, una fortificación colonial construida para proteger la bahía de los corsarios, aunque nunca tuvo que usar sus cañones. El Paseo Atkinson, en cambio, nació en 1886 gracias al empresario Juan Atkinson, quien impulsó la construcción de casas pareadas con jardín en un estilo muy europeo. Ambos paseos reflejan la fuerte presencia de inmigrantes ingleses e italianos que se instalaron en este cerro durante el auge portuario del siglo XIX, dejando una arquitectura única que hoy es parte del sitio Patrimonio Mundial.`,
        sabiasQue: `¿Sabías que Cerro Concepción fue uno de los primeros cerros habitados por extranjeros en Valparaíso? Por eso todavía conserva calles con nombres como "Paseo Atkinson" o templos como la Iglesia Luterana y la Iglesia Anglicana St. Paul's, construidos por esas mismas comunidades inmigrantes.`,
        fuente: `Foto: Carlos Figueroa Rojas (usuario Carlos_yo) — Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Paseo_Atkinson,_Cerro_Concepci%C3%B3n,_Valpara%C3%ADso_20201102_153.jpg)`
      }
    },
    "6": {
      id: "ascensor-artilleria",
      nombre: "Ascensor Artillería",
      pista: `Sube por el ascensor que mira a la Aduana y llega al paseo con el nombre de una fecha muy patriota, frente al museo de los marinos.`,
      dialogo: [
        { speaker: "gato", text: `Este ascensor es todo un caballero: partió en 1892...` },
        { speaker: "gato", text: `...aunque tuvo que esperar semanas por falta de agua para arrancar, típico.` },
        { speaker: "gato", text: `Arriba te espera el Paseo 21 de Mayo, con la vista más patriota de toda la bahía.` },
        { speaker: "gato", text: `De aquí se ve TODO Valparaíso, hasta mis siestas favoritas.` }
      ],
      album: {
        foto: "assets/patrimonio/ascensor-artilleria.jpg",
        titulo: "Ascensor Artillería y Paseo 21 de Mayo",
        texto: `El Ascensor Artillería conecta el plan de la ciudad, cerca del edificio de la Aduana, con el Cerro Artillería, uno de los balcones naturales más altos sobre la bahía. Fue inaugurado a fines de 1892 y comenzó a funcionar en enero de 1893, convirtiéndose en el tercer ascensor construido en Valparaíso. En su estación superior se encuentra el Paseo 21 de Mayo, cuyo trazado definitivo se completó en 1911, y que debe su nombre a la fecha del Combate Naval de Iquique. Desde este paseo, ubicado frente al Museo Marítimo Nacional, se obtiene una de las vistas más completas y fotografiadas de todo el puerto de Valparaíso.`,
        sabiasQue: `¿Sabías que el Paseo 21 de Mayo está justo al lado del Museo Marítimo Nacional, que exhibe reliquias de la Guerra del Pacífico? El nombre del paseo y lo que hay a su alrededor cuentan la misma historia naval de Chile.`,
        fuente: `Foto: Javier Rubilar (vía Flickr, usuario Machimon2006) — Wikimedia Commons, CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Ascensor_Artiller%C3%ADa.jpg)`
      }
    },
    "7": {
      id: "iglesia-la-matriz",
      nombre: "Iglesia La Matriz",
      pista: `En el barrio más viejo de todos, donde nació Valparaíso junto al mar, hay una iglesia que ha sido quemada, remecida y reconstruida... y sigue de pie.`,
      dialogo: [
        { speaker: "gato", text: `Esta iglesia es dura de matar, te lo digo yo.` },
        { speaker: "gato", text: `La quemó un pirata inglés, la movió un terremoto, la ahogó un maremoto...` },
        { speaker: "gato", text: `¡Y aquí sigue, firme!` },
        { speaker: "gato", text: `Si esta iglesia fuera gato, tendría como quinientas vidas.` },
        { speaker: "gato", text: `Un poco de respeto por la resiliencia porteña, por favor.` }
      ],
      album: {
        foto: "assets/patrimonio/iglesia-la-matriz.jpg",
        titulo: "Iglesia La Matriz (Barrio Puerto)",
        texto: `La Iglesia La Matriz es el templo más antiguo de Valparaíso y el corazón espiritual del Barrio Puerto, el sector donde nació la ciudad. Su historia comenzó en 1559 con una humilde capilla de adobe, que fue destruida por el corsario Francis Drake en 1578 y reconstruida varias veces a lo largo de los siglos, sobreviviendo además al maremoto de 1730 y al terremoto de 1822. El edificio que hoy se puede visitar se construyó entre 1837 y 1842. En 1971 fue declarada Monumento Histórico Nacional, junto con el barrio que la rodea, reconocido como Zona Típica por conservar el trazado más antiguo de la ciudad.`,
        sabiasQue: `¿Sabías que el Barrio Puerto, donde está la Iglesia La Matriz, es considerado el lugar exacto donde nació Valparaíso como ciudad? Mucho antes de que existieran los cerros con ascensores que hoy son tan famosos.`,
        fuente: `Foto: Techicortes — Wikimedia Commons, CC BY-SA 4.0 (https://commons.wikimedia.org/wiki/File:Monumento_Iglesia_de_la_Matriz,_Valpara%C3%ADso.jpg)`
      }
    },
    "8": {
      id: "la-sebastiana",
      nombre: "La Sebastiana",
      pista: `Sube al cerro Bellavista, pasa entre murales gigantes de colores, y busca la casa inconclusa que un poeta hizo suya y llamó como a su constructor.`,
      dialogo: [
        { speaker: "gato", text: `Aquí vivió el poeta más grande de Chile...` },
        { speaker: "gato", text: `...mirando el mar desde arriba con una copa de vino en la mano, dicen las malas lenguas.` },
        { speaker: "gato", text: `Le puso el nombre de un constructor que nunca terminó la casa...` },
        { speaker: "gato", text: `...¡pero el poeta sí supo terminar sus versos!` },
        { speaker: "gato", text: `Y mira estos murales de al lado, todo el cerro es una galería de arte gratis.` },
        { speaker: "gato", text: `Se me eriza el pelo de la emoción, en serio.` }
      ],
      album: {
        foto: "assets/patrimonio/la-sebastiana.jpg",
        titulo: "La Sebastiana y el Museo a Cielo Abierto",
        texto: `La Sebastiana fue una de las casas del poeta chileno Pablo Neruda, quien la compró en 1959 y la inauguró el 18 de septiembre de 1961 en el Cerro Bellavista. La construcción, iniciada por Sebastián Collado, había quedado inconclusa, y Neruda la terminó a su gusto, llena de vistas al mar y objetos curiosos que reflejaban su personalidad excéntrica. Hoy es un museo administrado por la Fundación Pablo Neruda. Muy cerca de allí se encuentra el Museo a Cielo Abierto, un conjunto de 20 murales pintados sobre los muros del cerro, iniciado en 1969 e inaugurado oficialmente en 1992, que convirtió a todo un barrio en una galería de arte público al aire libre, gratuita y abierta a cualquiera que camine por sus calles.`,
        sabiasQue: `¿Sabías que el Museo a Cielo Abierto empezó en 1969 como un proyecto de estudiantes de arte, se interrumpió por el Golpe de Estado de 1973 y solo pudo inaugurarse oficialmente en 1992? Casi 25 años después de su primera idea, con el regreso de la democracia a Chile.`,
        fuente: `Foto: Mikel Santamaria (vía Flickr) — Wikimedia Commons, CC BY-SA 2.0 (https://commons.wikimedia.org/wiki/File:Casa_Museo_La_Sebastiana_-_Pablo_Neruda,_Valparaiso.jpg)`
      }
    }
  },

  // ------------------------------------------------------------------
  // NPCs y carteles: la CLAVE es el dialogRef usado en MAPS.entities
  // ------------------------------------------------------------------
  npcs: {
    // @L en EL_PLAN — da la pista del hito 2 (Plaza Sotomayor)
    "lustrabotas": {
      nombre: "Don Lustrabotas",
      dialogo: [
        { speaker: "npc", text: `¿Buscái un recuerdo, cabra?` },
        { speaker: "npc", text: `Mirá el monumento del centro de la plaza.` },
        { speaker: "npc", text: `Ahí un capitán de bronce cuida a sus compañeros bajo tierra.` }
      ]
    },
    // @C en EL_PLAN — da la pista del hito 7 (Iglesia La Matriz)
    "casera": {
      nombre: "La Casera del Mercado",
      dialogo: [
        { speaker: "npc", text: `¿Perdida, mijita?` },
        { speaker: "npc", text: `En el barrio más viejo de Valparaíso hay una iglesia que no se cae ni a la mala.` },
        { speaker: "npc", text: `Anda a mirar detrás de ella, junto al mar.` }
      ]
    },
    // NPC en la estación baja del Ascensor Concepción — entrega el hito 3
    "ascensorista": {
      nombre: "El Ascensorista",
      dialogo: [
        { speaker: "npc", text: `Este ascensor cumplió más de 140 años, ¿sabía?` },
        { speaker: "npc", text: `Empezó a vapor en 1883, cuando esto era pura carreta y adoquín.` },
        { speaker: "npc", text: `Tome, m'ijita, se ganó este recuerdo por escuchar la historia completa.` }
      ]
    },
    // @U en CERRO_ALEGRE — da la pista del hito 4 (Palacio Baburizza)
    "guia_baburizza": {
      nombre: "Vecino del Cerro Alegre",
      dialogo: [
        { speaker: "npc", text: `¿Ve ese palacio con torrecita?` },
        { speaker: "npc", text: `Ahí vivió un empresario croata que se hizo rico con el salitre.` },
        { speaker: "npc", text: `Hoy guarda cuadros de museo, no fiestas. Entre por el patio.` }
      ]
    },
    // @G en CERRO_ARTILLERIA — da la pista del hito 6 (Paseo 21 de Mayo)
    "guia_artilleria": {
      nombre: "Guía Histórico",
      dialogo: [
        { speaker: "npc", text: `Suba por el ascensor que mira hacia la Aduana.` },
        { speaker: "npc", text: `Arriba está el Paseo 21 de Mayo, frente al Museo Marítimo Nacional.` },
        { speaker: "npc", text: `Desde ahí se ve toda la bahía, se lo aseguro.` }
      ]
    },
    // @M en CERRO_CONCEPCION (charla ambiente) y CERRO_BELLAVISTA (pista hito 8)
    "muralista": {
      nombre: "El Maestro Pincel",
      dialogo: [
        { speaker: "npc", text: `Estos muros no son solo cemento, cabro chico.` },
        { speaker: "npc", text: `Son el lienzo más grande y más libre de Chile.` },
        { speaker: "npc", text: `Cada mural cuenta algo que las palabras no alcanzan.` },
        { speaker: "npc", text: `Si tu Recuerdo anda escondido por acá arriba...` },
        { speaker: "npc", text: `...fíjate bien en los colores de las murallas.` },
        { speaker: "npc", text: `El arte siempre deja pistas para el que sabe mirar.` }
      ]
    },
    // NPC ambiente cerca del Muelle Prat (color de sabor, sin pista obligatoria)
    "pescador": {
      nombre: "Don Segundo",
      dialogo: [
        { speaker: "npc", text: `Llevo pescando en esta bahía desde antes que naciera tu abuela, m'ijita.` },
        { speaker: "npc", text: `El mar aquí guarda más historias que peces.` },
        { speaker: "npc", text: `Si buscas algo que se perdió, fíjate donde la ciudad mira al océano de frente...` },
        { speaker: "npc", text: `...el mar nunca olvida nada.` }
      ]
    },
    // NPC ambiente en los cerros (color de sabor, sin pista obligatoria)
    "vendedora_alfajores": {
      nombre: "La Tía Rosita",
      dialogo: [
        { speaker: "npc", text: `¡Alfajores caseros, mijito, calentitos y con manjar hasta el borde!` },
        { speaker: "npc", text: `¿Y esa cara de perdido? Siéntate un ratito.` },
        { speaker: "npc", text: `Yo llevo cuarenta años subiendo y bajando estos cerros con mi canasto...` },
        { speaker: "npc", text: `...así que si necesitas una pista de para dónde ir, pregúntame.` },
        { speaker: "npc", text: `De escaleras yo sé todo.` }
      ]
    },
    // ¶ cartel en la Plaza Sotomayor (EL_PLAN)
    "cartel_plaza": {
      nombre: "Cartel Turístico",
      dialogo: [
        { speaker: "narrador", text: `Plaza Sotomayor — Monumento a los Héroes de Iquique.` },
        { speaker: "narrador", text: `Inaugurado el 21 de mayo de 1886...` },
        { speaker: "narrador", text: `...en homenaje a los combatientes de la Guerra del Pacífico.` },
        { speaker: "narrador", text: `Bajo el monumento descansa una cripta con los restos de los héroes.` }
      ]
    },
    // ¶ cartel genérico reusable en miradores de los cerros
    "cartel_patrimonio": {
      nombre: "Cartel Turístico",
      dialogo: [
        { speaker: "narrador", text: `Valparaíso — Patrimonio de la Humanidad UNESCO desde el 2 de julio de 2003.` },
        { speaker: "narrador", text: `Sus cerros, escaleras y ascensores forman un trazado único en el mundo.` },
        { speaker: "narrador", text: `Cuidar este paisaje es cuidar la memoria de todos los que vivieron aquí.` }
      ]
    }
  },

  // ------------------------------------------------------------------
  // Cutscene final (al juntar 8/8)
  // ------------------------------------------------------------------
  final: [
    { speaker: "narrador", text: `La niebla se disipa lentamente.` },
    { speaker: "narrador", text: `El sol de la tarde ilumina los cerros de colores.` },
    { speaker: "narrador", text: `El gato se estira sobre un adoquín, satisfecho.` },
    { speaker: "gato", text: `¡Miau! Mira eso, Sofía.` },
    { speaker: "gato", text: `Se fue la camanchaca y volvió a aparecer mi puerto...` },
    { speaker: "gato", text: `...con todos sus colores, sus escaleras y sus historias en su lugar.` },
    { speaker: "gato", text: `Encontraste los 8 Recuerdos Patrimoniales, uno por uno, sin quejarte demasiado.` },
    { speaker: "gato", text: `Y eso que subiste como cien escaleras, no es cualquier cosa.` },
    { speaker: "gato", text: `¿Sabes por qué esto importa?` },
    { speaker: "gato", text: `Porque un pueblo que olvida su historia, olvida quién es.` },
    { speaker: "gato", text: `Este muelle, esta iglesia, estos ascensores...` },
    { speaker: "gato", text: `...no son solo fierro y cemento viejo.` },
    { speaker: "gato", text: `Son la memoria de toda la gente que vivió, trabajó y soñó en estos cerros.` },
    { speaker: "gato", text: `Cuidar el patrimonio no es cosa de museos aburridos, es cuidar la identidad de un lugar.` },
    { speaker: "gato", text: `Y Valparaíso, con toda su locura y sus gatos vagabundos como yo, se merece que la cuiden.` },
    { speaker: "gato", text: `Así que la próxima vez que subas un cerro o cruces una plaza, fíjate bien...` },
    { speaker: "gato", text: `...ahí abajo, o ahí arriba, siempre hay una historia esperando que alguien la recuerde.` },
    { speaker: "gato", text: `Gracias por salvar mi ciudad, Sofía.` },
    { speaker: "gato", text: `Ahora... ¿me traes un pescadito?` },
    { speaker: "gato", text: `Con tanto trabajo patrimonial me dio hambre.` }
  ],

  // ------------------------------------------------------------------
  // Textos de UI
  // ------------------------------------------------------------------
  ui: {
    tituloJuego: "La Leyenda de Valparaíso",
    subtitulo: "El Tesoro de los Cerros",
    presionaZ: "Presiona Z para comenzar",
    hudLabel: "Recuerdos",
    albumTitulo: "Álbum del Patrimonio",
    silueta: "???"
  }
};
