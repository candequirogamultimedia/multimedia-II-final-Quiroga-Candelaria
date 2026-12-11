(() => {
  'use strict';

  /* ===== CONFIGURACIÓN ===== */
  const STAGE = { w: 1200, h: 760 }, MARGIN = 120, ZOOM_STEP = 1.4;
  const M = '#FF52B1', C = '#92DAFF', A = '#4F60FF', K = '#171717', W = '#FFFFFF', G = '#F3F3F3';
  const V = '#7A5BFF', V2 = '#CDC3FF';   // violeta del CD 03 (el azul #4F60FF llevado hacia el violeta) y su tono suave

  /* ===== ESTADO COMPARTIDO (vive mientras la página esté abierta; NO se guarda en el navegador) ===== */
  const STATE = (window.ARCHIVO_STATE = window.ARCHIVO_STATE || { plantStage: 1 });
  const MAX_STAGE = 3;            // etapas de crecimiento de la planta
  const CUBE_STEPS = 15;          // clics hasta que el cubo queda resuelto
  const CAT_RESET = 3200;         // ms sin tocar al gatito para que se calme y reinicie el contador
  const CAT_ANGRY_AT = 10;        // toques para que se enoje
  let fotoOpen = false;           // true mientras la fototeca está abierta
  let bookOpen = false;           // true mientras el álbum (libro) está abierto
  let cdOpen = false;             // true mientras una sección de CD está abierta
  let noteOpen = false;           // true mientras el bloc de notas está abierto
  let tapeOpen = false;           // true mientras la ficha de un cassette está abierta
  STATE.studioOpen = false;       // true mientras el estudio de sonido está abierto (lo maneja la parte 2)

  /* =========================================================
     ENLACES A LOS PROYECTOS COMPLETOS (EDITÁ ACÁ)
     Cada botón "EXPLORAR PROYECTO ↗" abre su propia URL en una pestaña nueva.
     Dejalas vacías hasta tener las reales: el botón queda deshabilitado ("ENLACE PRÓXIMAMENTE") y no abre nada.
       TP 01 → El Festín Peludo · TP 02 → El Eco del Hielo · TP 03 → Galería de emociones
     Ejemplo: { url: 'https://tu-sitio.com/festin-peludo' }
     ========================================================= */
  const PROYECTOS = [
    { url: 'https://editor.p5js.org/Lourdes_Seoane/full/4_uNW3hzb' },   // TP 01 · El Festín Peludo
    { url: 'https://uadeeduar.sharepoint.com/sites/Section_581529/_layouts/15/stream.aspx?id=%2Fsites%2FSection%5F581529%2FDocumentos%20compartidos%2FEntregas%2FRECUPERATORIOS%2FDANELLO%20%2D%20QUIROGA%20%2D%20SEOANE%2Fvideomapping%20final%2Emp4&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2E1ea96efd%2Da23c%2D460c%2Da4e2%2D98bf2bf6e34c&share=cQo4TqOBcmDpTbK1bgx1MORqEgUCS5bYyqMcPNO7LlTRBYLXjw' },   // TP 02 · El Eco del Hielo
    { url: 'https://editor.p5js.org/Lourdes_Seoane/full/bGGmWmzNY' }    // TP 03 · Galería de emociones
  ];

  /* =========================================================
     BLOC DE NOTAS: CONTENIDO (EDITÁ ACÁ)
     Se abre con doble clic en el bloc de la estantería. Es un cuaderno que se hojea (clic en los bordes, ← → o los botones).
       titulo → va en la tapa y encabeza la primera página
       foto   → TU FOTOGRAFÍA. Está en la primera doble página, junto a la presentación.
                src: ruta o URL de la imagen (vacío = espacio de prueba "TU FOTO AQUÍ") · alt: descripción · pie: leyenda (opcional)
       paginas → la reflexión, página por página. Cada página es una lista de párrafos.
                 Una frase entre *asteriscos* se ve en cursiva. Si agregás páginas, el cuaderno suma hojas solo.
     ========================================================= */
  const NOTA = {
    titulo: 'Mi recorrido por Multimedia II',
    foto: {
      src: 'https://i.postimg.cc/28JTkHGB/Whats-App-Image-2026-12-11-at-1-05-47-AM.jpg',          // ← RUTA O URL DE TU FOTO (ej: 'https://.../mi-foto.jpg')
      alt: 'Yo',          // ← descripción de la foto (ej: 'Retrato de Candelaria')
      pie: 'Yo'           // ← leyenda opcional debajo de la foto
    },
    paginas: [
      // Página 1
      ['Soy Candelaria Quiroga y hace dos años vivo en Buenos Aires, donde estudio la doble titulación de Diseño Gráfico y Multimedia. Después de una experiencia un poco difícil con Multimedia I el año pasado, no sabía muy bien qué esperar de esta segunda cursada. Empecé con cierta incertidumbre y un poco de miedo, pero la verdad es que terminé disfrutándola mucho más de lo que imaginaba.'],
      // Página 2
      ['El primer trabajo práctico me generó bastante temor al principio. Trabajar con p5.js implicaba acercarme al código desde un lugar que no conocía demasiado, y tenía miedo de no poder llegar a desarrollar lo que imaginábamos. Sin embargo, con la ayuda de la inteligencia artificial y la experimentación, el proceso se volvió mucho más accesible. Me sorprendió muchísimo descubrir todo lo que se puede crear a través de la programación. Nunca había pensado realmente en el código como una herramienta para producir experiencias artísticas.'],
      // Página 3
      ['Creo que ese fue uno de los aprendizajes más significativos de la materia: entender que una obra de arte no tiene por qué ser necesariamente un cuadro colgado en una pared. También puede ser un espectáculo de luces, una intervención de videomapping o una experiencia interactiva. Descubrí que existen muchísimas formas de crear piezas capaces de transmitir emociones, utilizando distintos lenguajes, tecnologías, códigos y colores.'],
      // Página 4
      ['El segundo trabajo práctico fue probablemente uno de los procesos más difíciles. Nos costó encontrar un punto de partida y familiarizarnos con el videomapping y con un programa que nunca habíamos utilizado. Fue un proyecto que nos puso a prueba, pero rehacerlo para el recuperatorio nos permitió ordenar las ideas, replantear decisiones y llegar a una propuesta mucho más sólida.'],
      // Página 5
      ['Por último, el tercer trabajo fue el más complejo y ambicioso. Me resultó increíble descubrir que podíamos interactuar con elementos digitales a través de nuestras manos y sensores de una cámara. Era algo que antes ni siquiera imaginaba posible. Me siento muy orgullosa del resultado que conseguimos con mis compañeras en *Galería de Emociones*: desde el concepto hasta las visuales y la estética general, fue un proyecto que nos exigió mucho, pero cuyo resultado final nos dejó muy contentas.'],
      // Página 6
      ['Me voy de esta cursada con muchas más herramientas, curiosidad y ganas de seguir experimentando. Me gustaría continuar explorando las posibilidades de la programación, la interacción y las experiencias audiovisuales. Tengo muy buenas expectativas para Multimedia III. Sin dudas, fue una gran cursada y una experiencia que amplió mucho mi manera de entender el diseño.']
    ]
  };

  /* ===== TRABAJOS PRÁCTICOS: título y contratapa (EDITÁ ACÁ) ===== */
  const CDS = [
    ['El Festín Peludo', 'Un juego infantil desarrollado en p5.js que invita a explorar un restaurante habitado por animales. A través de sus personajes y dinámicas, propone una experiencia lúdica dentro de un universo propio.'],
    ['El Eco del Hielo', 'Un proyecto de videomapping sobre los cuerpos arquitectónicos de un edificio, que imagina cómo sería si fuera tomado por un hielo mágico y etéreo. La intervención transforma su estructura en un espectáculo audiovisual.'],
    ['Galería de emociones', 'Un proyecto de arte multimedial que busca convertir en tangibles las emociones abstractas que sentimos los seres humanos, creando una experiencia que nos invita a interactuar y dialogar con ellas.']
  ];
  /* Herramientas: [id, nombre, texto del lomo, color carcasa, color texto, color acento] */
  const TOOLS = [
    ['p5', 'p5.js', 'p5.js', M, K, A], ['resolume', 'Resolume Arena', 'Resolume', C, K, M],
    ['premiere', 'Adobe Premiere Pro', 'Premiere', A, W, C], ['ml5', 'ml5.js', 'ml5.js', K, W, M],
    ['ia', 'Inteligencia artificial', 'IA', W, K, A]
  ];

  /* =========================================================
     FICHAS DE LOS CASSETTES (EDITÁ ACÁ)
     Se abren con doble clic en cada cassette de la estantería.
       nombre → nombre completo del programa
       logo   → ruta o URL del LOGO OFICIAL (ej: 'img/logo-p5.svg'). Vacío = espacio reservado "LOGO OFICIAL".
       que    → qué es y cómo funciona · uso → cómo la usaste en tus trabajos prácticos
       tps    → en qué trabajos prácticos aparece (1, 2, 3)
     IA no tiene logo de marca: muestra un símbolo propio (si querés otro, poné su ruta en logo).
     ========================================================= */
  const FICHAS = {
    p5: { nombre: 'p5.js', logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_cfX66ZdjAFwk8cEeNkhUe1ErdYR1SITQLBp0o6OUYDVqAvlTfm6Ksqmd&s=10', tps: [1, 3],
      que: 'Una biblioteca de JavaScript orientada a la creación artística y visual. Permite generar gráficos, animaciones e interacciones escribiendo código.',
      uso: 'Fue la base para desarrollar El Festín Peludo y también la utilizamos en Galería de Emociones.' },
    resolume: { nombre: 'Resolume Arena', logo: 'https://play-lh.googleusercontent.com/b3PeB1AKG0L3lVo0zUpYst-yFi7zNwb4x3ASuhso40ajwKcTf2YIZ619MMZIqvpsg-sdyeziVtZ56rKLV2lx_g=s0-br30', tps: [2],
      que: 'Un software para crear y controlar visuales en tiempo real, muy utilizado en proyectos de videomapping y espectáculos audiovisuales.',
      uso: 'Lo utilizamos para el videomapping de El Eco del Hielo.' },
    premiere: { nombre: 'Adobe Premiere Pro', logo: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Adobe_Premiere_Pro_CC_icon.svg/1280px-Adobe_Premiere_Pro_CC_icon.svg.png?utm_source=es.wikipedia.org&utm_campaign=index&utm_content=thumbnail', tps: [2],
      que: 'Un programa de edición de video que permite organizar, montar y editar material audiovisual.',
      uso: 'Lo utilizamos para armar y editar los contenidos audiovisuales de El Eco del Hielo.' },
    ml5: { nombre: 'ml5.js', logo: 'https://ml5js.org/static/397f072e86a82f99214da9287f0e9533/ccc41/_thumb.png', tps: [3],
      que: 'Una biblioteca que facilita el uso de modelos de aprendizaje automático en proyectos creativos e interactivos, para incorporar reconocimiento y procesamiento de información.',
      uso: 'La utilizamos en Galería de Emociones para la interacción mediante la cámara y sus sensores.' },
    ia: { nombre: 'Inteligencia artificial', logo: '', tps: [1, 2, 3],
      que: 'Una herramienta de asistencia que puede ayudar a explorar ideas, resolver problemas, experimentar y acompañar procesos creativos y de programación.',
      uso: 'La utilicé como apoyo durante el desarrollo de los distintos trabajos prácticos.' }
  };

  /* ===== CONTENIDO DE LAS PESTAÑAS (clave = id del objeto) ===== */
  const CONTENT = {
    camara: { title: 'Cámara', col: C, text: 'Un registro de pruebas, experimentos y momentos del proceso.' },
    album: { title: 'Álbum de referencias', col: M, text: 'Una colección de proyectos, artistas e ideas que inspiraron mi recorrido.' },
    cuaderno: { title: 'Bloc de notas', col: K, text: 'Un espacio dedicado a mi recorrido y mi identidad como diseñadora.' },
    auriculares: { title: 'Estudio', col: A, text: 'Un espacio para explorar las herramientas, los procesos y las posibilidades del diseño que dieron forma a mis tres proyectos.' },
    gato: { title: 'Juguete de gatito', col: M, text: 'Un pequeño compañero de la estantería.', extra: 'Miau. 🐈',
      audio: '' /* ← opcional: 'miau.mp3' reemplaza el sonido sintetizado */ },
    pelota: { title: 'Pelotita saltarina', col: M, text: 'Boing.' },
    cubo: { title: 'Cubo Rubik', col: A },
    planta: { title: 'Maceta con planta', col: C, text: 'Una pequeña planta con ganas de crecer.' }
  };
  CDS.forEach(([t, d], i) => CONTENT['tp' + (i + 1)] = { tag: 'Trabajo práctico 0' + (i + 1), title: t, col: [M, C, A][i], text: d });
  TOOLS.forEach(([id, n], i) => CONTENT[id] = { tag: 'Herramienta', title: n, col: [M, C, A, K, A][i], text: 'Una de las herramientas que utilicé durante la cursada.' });

  /* ===== FOTOTECA: TUS FOTOGRAFÍAS (EDITÁ ACÁ) =====
     src → ruta o URL (vacío = espacio de prueba) · alt · ratio (ancho/alto) · nombre · proyecto · fecha */
  const FOTOS = [
    { src: 'https://i.postimg.cc/1t6WgbRn/Whats-App-Image-2026-08-16-at-1-14-52-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/W1HS5sht/Whats-App-Image-2026-12-11-at-1-36-50-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/gjzvY7n5/Whats-App-Image-2026-12-11-at-1-36-48-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/qBZbZBP8/Whats-App-Image-2026-12-11-at-2-08-27-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/Jh8tVkyp/Whats-App-Image-2026-12-11-at-1-36-52-AM-(3).jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/mhxBYvC0/Whats-App-Image-2026-12-11-at-1-36-51-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/02gzdF8W/Whats-App-Image-2026-12-11-at-1-36-52-AM-(2).jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' },
    { src: 'https://i.postimg.cc/q7hDTP26/Whats-App-Image-2026-12-11-at-1-36-52-AM.jpg', alt: '', ratio: 4 / 3, nombre: '', proyecto: '', fecha: '' }
  ];

  /* =========================================================
     LIBROS: CONTENIDO (EDITÁ ACÁ)
     Unidades "u": en el álbum cada página mide 100 × 135; en los booklets de los CDs, 100 × 100.
     TIPOS (t): 'foto' {x,y,w,r,rot,c,frame,cut,src,alt} · 'tape' {x,y,w,rot,c} · 'sticker' {x,y,text,k:'pill'|'tag'|'circle',c,rot}
       'note' {x,y,text,size,c,rot} · 'doodle' {k:'arrow'|'circle'|'line'|'star'|'wave'|'x',x,y,w,rot,c}
       'shape' {k:'circle'|'rect'|'half'|'tri'|'ring',x,y,w,h,c} · 'title' {x,y,text,size,c} · 'txt' {x,y,text,size,c}
     COLORES (c): m c a v k w g · m2 c2 a2 v2 (suaves)
     ========================================================= */
  const TPS = ['El Festín Peludo', 'El Eco del Hielo', 'Galería de emociones'];
  const SECS = ['Concepto e inspiración', 'Proceso', 'Resultado'];
  const BC = { m: [M, K], c: [C, K], a: [A, W], v: [V, W], k: [K, W], w: [W, K], g: [G, K], m2: ['#FFC2E3', K], c2: ['#D4EEFF', K], a2: ['#BCC3FF', K], v2: [V2, K] };
  const TAPEC = { w: 'rgba(236,233,224,.78)', c: 'rgba(146,218,255,.62)', m: 'rgba(255,82,177,.42)', a: 'rgba(79,96,255,.38)', v: 'rgba(122,91,255,.4)' };
  const DOO = {
    arrow: ['0 0 100 40', 'M3 31C30 4 62 4 90 22M77 10L92 23L75 30'],
    circle: ['0 0 100 50', 'M52 4C84 2 98 14 94 30C88 46 38 49 10 38C-2 28 6 10 40 5C54 3 66 5 74 9'],
    line: ['0 0 100 20', 'M3 12C20 5 30 18 50 10S80 4 97 12'],
    star: ['0 0 40 40', 'M20 3L24.5 15L37 15.5L27 23.5L30.5 36L20 28.5L9.5 36L13 23.5L3 15.5L15.5 15Z'],
    wave: ['0 0 100 24', 'M3 12q8-12 16 0t16 0t16 0t16 0t16 0t16 0'],
    x: ['0 0 30 30', 'M4 4L26 26M26 4L4 26']
  };

  /* =========================================================
     ÁLBUM DE REFERENCIAS (EDITÁ ACÁ)
     Cinco referentes, un pliego (dos páginas enfrentadas) para cada uno:
       01–02 Refik Anadol · 03–04 Chris Noelle · 05–06 Björk · 07–08 Brainwave Art · 09–10 Memo Akten
     Cada referente: nombre · titulo (\n = salto de línea) · disciplinas · texto (una frase entre *asteriscos* va en cursiva)
       · fotos (las imágenes de las obras: poné la ruta o URL en src) · notas (otras obras que aparecen como anotaciones).
     Las imágenes vacías muestran un espacio reservado con el nombre de la obra, para que sepas cuál va en cada lugar.
     ========================================================= */
  const REFERENTES = [
    // ---------- 01 · REFIK ANADOL (páginas 01 y 02) ----------
    { nombre: 'Refik Anadol', titulo: 'Refik\nAnadol',
      disciplinas: ['Arte generativo', 'Inteligencia artificial', 'Instalaciones inmersivas'],
      texto: [   // [parte de la página izquierda, parte de la página derecha]: juntas forman el texto completo
        'Refik Anadol es un artista y diseñador que explora el vínculo entre el arte, la tecnología y la inteligencia artificial. A través de grandes volúmenes de datos, algoritmos y sistemas de aprendizaje automático, crea obras audiovisuales que transforman información en imágenes abstractas, fluidas y en constante movimiento.',
        'En proyectos como *Unsupervised*, presentado en el MoMA, utiliza inteligencia artificial para reinterpretar miles de imágenes de la colección del museo y generar nuevas composiciones visuales. Otras obras, como *Melting Memories*, *Machine Hallucinations* y *WDCH Dreams*, exploran la memoria, la arquitectura y la naturaleza mediante proyecciones e instalaciones inmersivas. Su trabajo me inspira por la manera en que transforma elementos invisibles o complejos en experiencias visuales, y por las posibilidades que encuentra en el cruce entre creatividad y tecnología.'
      ],
      fotos: [   // 1.ª = imagen protagonista · 2.ª y 3.ª = imágenes complementarias. src = ruta o URL (vacío = espacio reservado con el nombre de la obra)
        { obra: 'Unsupervised', src: 'https://i.postimg.cc/KYP0sGmY/Unsupervised.jpg' },
        { obra: 'Melting Memories', src: 'https://i.postimg.cc/44SQP7p5/meltingmoment.jpg' },
        { obra: 'Machine Hallucinations', src: 'https://i.postimg.cc/L4wjLdp8/machibenocqueca.jpg' }
      ],
      notas: ['Melting Memories', ''] },

    // ---------- 02 · CHRIS NOELLE (páginas 03 y 04) ----------
    { nombre: 'Chris Noelle', titulo: 'Chris\nNoelle',
      disciplinas: ['Videomapping', 'Arte audiovisual', 'Lightpainting'],
      texto: [   // [parte de la página izquierda, parte de la página derecha]: juntas forman el texto completo
        'Chris Noelle, también conocido como ToFa, es un artista multimedia que trabaja con luz, fotografía experimental, animación y proyección sobre espacios arquitectónicos. Su obra explora las posibilidades de transformar el entorno a través de imágenes, movimientos y efectos lumínicos, combinando recursos digitales con elementos del espacio físico.',
        'En *Bending Ice*, una instalación audiovisual presentada durante el festival Lichtspiele en Austria, utiliza animaciones 3D, formaciones de cristales de hielo y trazados arquitectónicos para transformar la fachada de un edificio en una composición glacial en movimiento. También desarrolla trabajos de lightpainting, una técnica fotográfica en la que utiliza fuentes de luz y largas exposiciones para crear formas y recorridos luminosos. Me interesa especialmente su capacidad para intervenir espacios y convertir superficies arquitectónicas en escenarios visuales, construyendo atmósferas a través de la luz, el movimiento y la imagen.'
      ],
      fotos: [   // 1.ª = imagen protagonista · 2.ª y 3.ª = imágenes complementarias. src = ruta o URL (vacío = espacio reservado con el nombre de la obra)
        { obra: 'Bending Ice', src: 'https://i.postimg.cc/43yvkpk4/bending.jpg' },
        { obra: 'Lightpainting', src: 'https://i.postimg.cc/dVxkCXp9/light.jpg' },
        { obra: 'Luz y fotografía experimental', src: 'https://i.postimg.cc/25nk5Kf0/light2.jpg' }
      ],
      notas: [] },

    // ---------- 03 · BJÖRK (páginas 05 y 06) ----------
    { nombre: 'Björk', titulo: 'Björk',
      disciplinas: ['Música experimental', 'Arte multimedial', 'Tecnología e interactividad'],
      texto: [   // [parte de la página izquierda, parte de la página derecha]: juntas forman el texto completo
        'Björk es una artista islandesa cuya obra se caracteriza por la experimentación constante y la combinación de música, imagen, tecnología y naturaleza. A lo largo de su carrera construyó un universo artístico propio, en el que cada álbum desarrolla una identidad sonora y visual particular.',
        'Uno de sus proyectos más interesantes es *Biophilia* (2011), una propuesta que fue mucho más allá de un álbum musical: combinó canciones, aplicaciones interactivas, animaciones y experiencias educativas para explorar las relaciones entre la música y los fenómenos naturales. Más adelante, con *Vulnicura*, experimentó con videos en realidad virtual, mientras que en *Cornucopia* llevó su universo visual y sonoro al terreno de las instalaciones escénicas, las proyecciones y las experiencias inmersivas. También encuentro una gran inspiración en la sensibilidad visual y sonora de *Vespertine*. Su obra me interesa no solo por su estética, sino por su manera de entender el arte como un espacio de experimentación en el que la música puede dialogar con múltiples disciplinas y tecnologías.'
      ],
      fotos: [   // 1.ª = imagen protagonista · 2.ª y 3.ª = imágenes complementarias. src = ruta o URL (vacío = espacio reservado con el nombre de la obra)
        { obra: 'Biophilia', src: 'https://i.postimg.cc/GpxWVwRs/bio.jpg' },
        { obra: 'Vespertine', src: 'https://i.postimg.cc/FKNqjWS5/vespfag.jpg' },
        { obra: 'Cornucopia', src: 'https://i.postimg.cc/HWrpcnH9/cornucopia.jpg' }
      ],
      notas: ['Cornucopia'] },

    // ---------- 04 · BRAINWAVE ART (páginas 07 y 08) ----------
    { nombre: 'Brainwave Art', titulo: 'Brainwave\nArt',
      disciplinas: ['Arte generativo', 'Neurociencia', 'Interactividad'],
      texto: [   // [parte de la página izquierda, parte de la página derecha]: juntas forman el texto completo
        'Brainwave Art es una forma de experimentación artística que utiliza la actividad eléctrica del cerebro como materia prima para crear imágenes, sonidos y experiencias interactivas.',
        'A través de dispositivos que registran señales cerebrales, como los sensores EEG, es posible traducir determinados patrones de actividad en cambios de color, movimiento, formas y composiciones audiovisuales. Proyectos como *DREAM 2.2*, una instalación que transforma la actividad cerebral durante el sueño en proyecciones audiovisuales, o *Encephaloprints*, que genera imágenes en tiempo real a partir de las señales de cada participante, exploran esta relación entre mente y expresión artística. Me resulta especialmente interesante la posibilidad de convertir algo tan abstracto e invisible como la actividad cerebral en una experiencia perceptible. Este tipo de propuestas me inspira a investigar nuevas formas de interacción y a pensar cómo la tecnología puede ayudarnos a representar aquello que normalmente no podemos ver.'
      ],
      fotos: [   // 1.ª = imagen protagonista · 2.ª y 3.ª = imágenes complementarias. src = ruta o URL (vacío = espacio reservado con el nombre de la obra)
        { obra: 'DREAM 2.2', src: 'https://i.postimg.cc/ZYdGzdJb/coso.webp' },
        { obra: 'Encephaloprints', src: 'https://i.postimg.cc/GhMJMX6t/ence.jpg' },
        { obra: 'Vitruvian Person', src: 'https://i.postimg.cc/RCdcFPS0/perrson.jpg' }
      ],
      notas: ['A (Geometric) Tapestry of Your Brain'] },

    // ---------- 05 · MEMO AKTEN (páginas 09 y 10) ----------
    { nombre: 'Memo Akten', titulo: 'Memo\nAkten',
      disciplinas: ['Arte computacional', 'Inteligencia artificial', 'Percepción'],
      texto: [   // [parte de la página izquierda, parte de la página derecha]: juntas forman el texto completo
        'Memo Akten es un artista e investigador que explora las relaciones entre tecnología, naturaleza, percepción e inteligencia artificial. Su trabajo combina programación, algoritmos, imágenes en movimiento e instalaciones interactivas para investigar cómo interpretamos el mundo que nos rodea.',
        'En su serie *Learning to See*, desarrolla sistemas de inteligencia artificial que reinterpretan imágenes de objetos cotidianos y las transforman en composiciones abstractas, cuestionando nuestra manera de reconocer y percibir la realidad. En otros proyectos, como *Simple Harmonic Motion* y *Deep Meditations*, experimenta con patrones, movimientos y sonidos generados mediante sistemas computacionales. Me interesa especialmente su manera de utilizar la programación y la inteligencia artificial como herramientas de exploración artística, demostrando que la tecnología no solo permite producir imágenes, sino también construir nuevas formas de percepción y expresión.'
      ],
      fotos: [   // 1.ª = imagen protagonista · 2.ª y 3.ª = imágenes complementarias. src = ruta o URL (vacío = espacio reservado con el nombre de la obra)
        { obra: 'Learning to See', src: 'https://i.postimg.cc/N0PRDFn6/jhgfd.jpg' },
        { obra: 'Simple Harmonic Motion', src: 'https://i.postimg.cc/HnmDhYc0/simple.jpg' },
        { obra: 'Deep Meditations', src: 'https://i.postimg.cc/GhMVkJQh/deep.jpg' }
      ],
      notas: ['The Awesome Machinery of Nature'] }
  ];

  // Guardas del álbum (izquierda = interior de la tapa, con el índice · derecha = interior de la contratapa)
  const GUARDA_L = { bg: 'c2', items: [
    { t: 'title', x: 9, y: 12, text: 'Índice', size: 6.5, c: 'k' },
    { t: 'txt', x: 9, y: 34, size: 2.2, c: 'k', text: REFERENTES.map((r, i) => `${String(2 * i + 1).padStart(2, '0')}–${String(2 * i + 2).padStart(2, '0')}   ${r.nombre}`).join('\n') },
    { t: 'shape', k: 'circle', x: 58, y: 92, w: 34, c: 'm' },
    { t: 'shape', k: 'circle', x: 44, y: 106, w: 18, c: 'a' }
  ] };
  const GUARDA_R = { bg: 'a2', items: [
    { t: 'shape', k: 'circle', x: 10, y: 14, w: 30, c: 'c' },
    { t: 'shape', k: 'circle', x: 32, y: 34, w: 16, c: 'm' },
    { t: 'txt', x: 9, y: 112, size: 2.2, c: 'k', text: 'Multimedia II\nUn archivo personal' }
  ] };

  /* Portada interior del álbum (sin fotos: círculos de color) */
  const ALBUM_PORTADA = { cover: 1, no: '', items: [
      { t: 'shape', k: 'circle', x: 46, y: 7, w: 46, c: 'm' },
      { t: 'shape', k: 'rect', x: 0, y: 104, w: 100, h: 31, c: 'c2' },
      { t: 'title', x: 9, y: 12, text: 'Álbum de\nreferencias', size: 11.5, c: 'k' },
      // círculos de color (en lugar de fotos)
      { t: 'shape', k: 'circle', x: 12, y: 48, w: 42, c: 'a' },
      { t: 'shape', k: 'circle', x: 42, y: 62, w: 30, c: 'c', op: .9 },
      { t: 'shape', k: 'ring', x: 62, y: 44, w: 16, c: 'k' },
      { t: 'shape', k: 'circle', x: 70, y: 82, w: 9, c: 'm' },
      { t: 'doodle', k: 'star', x: 78, y: 50, w: 9, rot: 12, c: 'k' },
      { t: 'sticker', x: 9, y: 112, text: 'Multimedia II', k: 'pill', c: 'k', rot: -2 },
      { t: 'note', x: 52, y: 114, text: 'Un archivo personal', size: 3.4, c: 'a', rot: -3 }
    ] };

  /* ===== BOOKLETS DE LOS CDs (EDITÁ ACÁ) =====
     audio → vacío = suena la música original compuesta para cada CD (MUSICA_SINTE, más abajo) · si ponés la ruta de un archivo, suena ese archivo en su lugar · disc → 4 colores del disco
     bg / decor → fondo · k1,k2,k3 → colores del booklet · sf → color suave · tp → cintas · a,b → formas */
  /* =========================================================
     TAPAS DE LOS CDs (las mismas en la estantería y en la tapa del booklet)
     Ilustraciones planas, dibujadas con código (SVG), inspiradas en cada trabajo y con la paleta del sitio:
       TP1 · el gatito mozo en el restaurante (lámparas colgantes y piso rosa)
       TP2 · el edificio de noche intervenido por el hielo (árbol proyectado, destellos y nieve)
       TP3 · la sala inmersiva (una persona frente a luces flotantes y los símbolos de las emociones)
     Cada dibujo deja libre la izquierda: ahí van "Multimedia II", el número y el nombre del TP.
     ========================================================= */
  const svgBg = (body, fallback) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='xMidYMid slice'>${body}</svg>`)}") center/cover no-repeat,${fallback}`;
  const spark = (x, y, r, c, o = 1) =>                                   // destello de 4 puntas
    `<path d='M${x} ${y - r}C${x + r * .18} ${y - r * .18} ${x + r * .18} ${y - r * .18} ${x + r} ${y}C${x + r * .18} ${y + r * .18} ${x + r * .18} ${y + r * .18} ${x} ${y + r}C${x - r * .18} ${y + r * .18} ${x - r * .18} ${y + r * .18} ${x - r} ${y}C${x - r * .18} ${y - r * .18} ${x - r * .18} ${y - r * .18} ${x} ${y - r}Z' fill='${c}' opacity='${o}'/>`;

  // TP1 · El Festín Peludo
  const COVER_TP1 = svgBg(
    // piso rosa claro, liso, con una sombra suave donde se junta con la pared
    `<defs><linearGradient id='p' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${K}' stop-opacity='.14'/><stop offset='1' stop-color='${K}' stop-opacity='0'/></linearGradient></defs>` +
    `<rect y='80' width='100' height='20' fill='#FFC2E3'/><rect y='80' width='100' height='3.2' fill='url(#p)'/>` +
    // lámparas colgantes
    [58, 92].map(x => `<rect x='${x - .3}' y='0' width='.6' height='11' fill='${K}'/><path d='M${x - 7} 18A7 7 0 0 1 ${x + 7} 18Z' fill='${A}'/>` +
      `<path d='M${x - 4} 18A4 2.6 0 0 0 ${x + 4} 18Z' fill='${W}'/>`).join('') +
    // gatito mozo
    `<ellipse cx='76' cy='81' rx='15' ry='2.2' fill='${K}' opacity='.18'/>` +
    `<path d='M86 70C93 70 94 61 89 60' fill='none' stroke='#5A5552' stroke-width='2.2' stroke-linecap='round'/>` +
    `<rect x='64' y='60' width='24' height='20' rx='6' fill='${K}'/>` +
    `<path d='M72.5 60L76 66L79.5 60Z' fill='${W}'/><path d='M75 61.5h2l-.5 5h-1Z' fill='${M}'/>` +
    `<rect x='79.5' y='65' width='5' height='2.6' rx='.8' fill='${C}'/>` +
    `<ellipse cx='62.5' cy='68' rx='3.3' ry='6.5' fill='#B4B1AC'/><ellipse cx='89.5' cy='68' rx='3.3' ry='6.5' fill='#B4B1AC'/>` +
    `<path d='M62 46L64 30L72 39Z' fill='#B4B1AC'/><path d='M90 46L88 30L80 39Z' fill='#B4B1AC'/>` +
    `<path d='M64.2 39.5L65 33L69.5 38Z' fill='#FFC2E3'/><path d='M87.8 39.5L87 33L82.5 38Z' fill='#FFC2E3'/>` +
    `<ellipse cx='76' cy='48' rx='15.5' ry='13.5' fill='#B4B1AC'/>` +
    `<ellipse cx='76' cy='52' rx='8.5' ry='7' fill='${W}'/>` +
    `<circle cx='70.2' cy='46.5' r='2.1' fill='${K}'/><circle cx='81.8' cy='46.5' r='2.1' fill='${K}'/>` +
    `<circle cx='70.8' cy='45.8' r='.65' fill='${W}'/><circle cx='82.4' cy='45.8' r='.65' fill='${W}'/>` +
    `<path d='M74.8 50.2h2.4L76 51.7Z' fill='${K}'/>` +
    `<path d='M74.4 53.2Q75.2 54.2 76 53.2Q76.8 54.2 77.6 53.2' fill='none' stroke='${K}' stroke-width='.45' stroke-linecap='round'/>` +
    `<ellipse cx='67.2' cy='52.5' rx='2.4' ry='1.5' fill='${M}' opacity='.55'/><ellipse cx='84.8' cy='52.5' rx='2.4' ry='1.5' fill='${M}' opacity='.55'/>` +
    `<path d='M58 50.5l7.5 1M58.5 54l7-.6M94 50.5l-7.5 1M93.5 54l-7-.6' stroke='#5A5552' stroke-width='.45' stroke-linecap='round'/>`,
    M);

  // TP2 · El Eco del Hielo
  const BW = '#F7FBFF', BS = '#D9EEFF';                                    // fachada y sombra
  const COVER_TP2 = svgBg(
    `<rect width='100' height='100' fill='${C}'/>` +
    `<rect y='55' width='100' height='45' fill='#B8E6FF'/>` +
    // edificio
    `<path d='M70 20H98V27H90V92H84V27H70Z' fill='${BS}'/>` +
    `<rect x='46' y='46' width='38' height='46' fill='${BW}'/>` +
    `<path d='M44 47Q65 37 86 47V49H44Z' fill='${BW}'/>` +
    `<path d='M55 38A6 6 0 0 1 67 38Z' fill='${BS}'/><rect x='53' y='38' width='16' height='5' fill='${BS}'/>` +
    `<rect x='82' y='56' width='15' height='15' fill='${BS}'/><circle cx='89.5' cy='63.5' r='5' fill='${A}' opacity='.85'/>` +
    `<circle cx='88' cy='62' r='1' fill='${W}'/>` +
    [52, 60, 68, 76].map(y => [49, 57, 65, 73].map(x => `<rect x='${x}' y='${y}' width='5' height='4.4' fill='${A}' opacity='.28'/>`).join('')).join('') +
    `<rect x='44' y='59' width='42' height='.8' fill='${BS}'/><rect x='44' y='67' width='42' height='.8' fill='${BS}'/>` +
    // árbol de hielo proyectado sobre la fachada
    `<g fill='none' stroke='${A}' stroke-width='.7' stroke-linecap='round' opacity='.75'>` +
    `<path d='M64 92V70M64 80L57 72M64 76L71 67M64 72L60 63M64 70L68 60M57 72L54 66M71 67L75 62M60 63L58 57M68 60L70 54M64 72V58'/>` +
    `<path d='M54 66q-2-1-1.5-2.6M75 62q2-.5 2-2M58 57q-1.6-.6-1-2M70 54q1.5-.3 1.3-1.8'/></g>` +
    // suelo
    `<rect y='92' width='100' height='8' fill='${W}'/><rect y='91.6' width='100' height='.8' fill='${A}' opacity='.5'/>` +
    // destellos y nieve
    spark(40, 30, 3.4, W) + spark(77, 12, 2.4, W) + spark(30, 50, 1.8, W, .9) + spark(93, 40, 1.6, W, .9) +
    [[50, 8], [62, 26], [36, 14], [22, 34], [96, 50], [42, 62], [28, 72], [66, 15]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='.8' fill='${W}' opacity='.9'/>`).join(''),
    C);

  // TP3 · Galería de Emociones
  const COVER_TP3 = svgBg(
    `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${V}'/><stop offset='.62' stop-color='#9D6BFF'/><stop offset='1' stop-color='#FF8FCB'/></linearGradient>` +
    `<radialGradient id='f' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='${W}' stop-opacity='.55'/><stop offset='1' stop-color='${W}' stop-opacity='0'/></radialGradient>` +
    `<filter id='b'><feGaussianBlur stdDeviation='.6'/></filter></defs>` +
    `<rect width='100' height='100' fill='url(#g)'/>` +
    // piso que refleja la luz
    `<path d='M0 84H100V100H0Z' fill='${W}' opacity='.12'/><ellipse cx='72' cy='92' rx='22' ry='4' fill='url(#f)'/>` +
    // luces flotantes
    `<g filter='url(#b)'>` +
    [[56, 16, 3, W, .8], [70, 30, 4.2, '#FFC2E3', .75], [88, 18, 2.4, C, .85], [62, 48, 2, W, .7], [92, 44, 3.4, W, .6], [80, 60, 2.2, '#FFC2E3', .8],
      [50, 66, 1.6, C, .8], [96, 72, 1.8, W, .7], [74, 8, 1.4, W, .8], [44, 34, 1.2, W, .6], [86, 78, 1.4, W, .6], [58, 84, 1.8, '#FFC2E3', .55]]
      .map(([x, y, r, c, o]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${c}' opacity='${o}'/>`).join('') + `</g>` +
    // símbolos de las emociones (calma · ira · apego)
    `<g fill='none' stroke='${W}' stroke-width='.6' opacity='.55'><circle cx='86' cy='32' r='5'/><circle cx='86' cy='32' r='3'/>` +
    `<path d='M50 26l3-5.5 3 5.5ZM55 26l3-5.5 3 5.5Z'/><circle cx='93' cy='60' r='3.2'/><circle cx='96' cy='60' r='3.2'/></g>` +
    // persona frente a la proyección
    `<ellipse cx='72' cy='90.4' rx='5' ry='1' fill='${K}' opacity='.35'/>` +
    `<circle cx='72' cy='62.5' r='2.6' fill='${K}'/><path d='M68.6 66.5Q72 64.6 75.4 66.5L76 78H68Z' fill='${K}'/>` +
    `<path d='M68.6 77.5H71.6L71.4 90H69.2ZM72.4 77.5H75.4L74.8 90H72.6Z' fill='${K}'/>`,
    V);

  const CD_COVERS = [COVER_TP1, COVER_TP2, COVER_TP3];   // mismas tapas que los CDs de la estantería
  const CDT = [
    { n: 1, name: CDS[0][0], ttl: 'El Festín\nPeludo', col: M, k1: 'm', k2: 'c', k3: 'a', sf: 'm2', tp: 'm', a: 'circle', b: 'half', ink: K,
      bg: '#FFE4F2', disc: [M, '#FFFFFF', '#FFC2E3', '#FF8FCB'], audio: '',
      decor: 'radial-gradient(circle at 12% 88%,rgba(255,82,177,.16) 0 15%,transparent 15.3%),radial-gradient(circle at 92% 10%,rgba(146,218,255,.35) 0 9%,transparent 9.3%),radial-gradient(circle at 84% 92%,rgba(79,96,255,.12) 0 7%,transparent 7.3%)' },
    { n: 2, name: CDS[1][0], ttl: 'El Eco\ndel Hielo', col: C, k1: 'c', k2: 'a', k3: 'k', sf: 'c2', tp: 'c', a: 'tri', b: 'ring', ink: K,
      bg: '#E2F3FF', disc: [C, '#FFFFFF', '#D4EEFF', A], audio: '',
      decor: 'linear-gradient(115deg,transparent 0 55%,rgba(255,255,255,.55) 55% 70%,transparent 70%),linear-gradient(115deg,transparent 0 20%,rgba(146,218,255,.22) 20% 28%,transparent 28%)' },
    { n: 3, name: CDS[2][0], ttl: 'Galería de\nemociones', col: V, k1: 'v', k2: 'm', k3: 'c', sf: 'v2', tp: 'a', a: 'ring', b: 'circle', ink: W,
      bg: '#E6E0FF', disc: [V, '#FF9AD5', '#92DAFF', '#FFFFFF'], audio: '',
      decor: 'radial-gradient(circle at 18% 78%,transparent 0 12%,rgba(122,91,255,.22) 12.4% 13.2%,transparent 13.6% 19%,rgba(122,91,255,.16) 19.4% 20%,transparent 20.4%),radial-gradient(circle at 88% 14%,rgba(255,82,177,.14) 0 8%,transparent 8.3%)' }
  ];

  /* =========================================================
     BOOKLETS DE LOS TRES TP: CONTENIDO (EDITÁ ACÁ)
     Cada booklet tiene 12 páginas y su contenido es independiente:
       titulo    → título de la portada (\n = salto de línea)
       creditos  → nombres que se suman a los créditos (portada y página 12)
       concepto / referencias / etapa1 / etapa2 / etapa3 → { titulo, texto }. Una frase entre *asteriscos* se ve en cursiva.
       fotos     → las fotografías de cada página, por número de página. Cada '' es un espacio de foto:
                   poné adentro la ruta o URL de tu imagen (ej: 'https://.../foto.jpg'). Vacío = espacio de prueba "FOTO".
     ========================================================= */
  const CREDITOS = ["D'Anello Sofía", 'Quiroga Candelaria', 'Seoane Lourdes'];
  const BOOKLETS = [
    // ---------- TP1 · EL FESTÍN PELUDO ----------
    { titulo: 'El Festín\nPeludo', creditos: CREDITOS,
      concepto: { titulo: 'Concepto',
        texto: 'La idea era crear un juego de estética infantil ambientado en una cocina. El jugador comienza a trabajar en un restaurante y va recorriendo sus distintos puestos de trabajo, poniendo a prueba sus habilidades en cada uno de ellos hasta completar la jornada.' },
      referencias: { titulo: 'Referencias',
        texto: 'Tomamos como inspiración los clásicos juegos Flash de cocina, muy populares durante la década de 2010, junto con los juegos infantiles protagonizados por animalitos. Entre nuestras referencias se encuentran *Cooking Mama*, *Animal Crossing* y *Papa Louie*.' },
      etapa1: { titulo: 'Etapa 1 — Personajes y puestos de trabajo',
        texto: 'Comenzamos definiendo los distintos puestos del restaurante y creando a sus personajes. Buscábamos que fueran tiernos y tuvieran una estética amigable. En un principio dibujamos los animalitos a mano, pero al intentar trasladarlos a los gráficos de p5.js vimos que no funcionaban como esperábamos. Finalmente, recurrimos a la inteligencia artificial para desarrollar sus versiones definitivas.' },
      etapa2: { titulo: 'Etapa 2 — Desarrollo de los minijuegos',
        texto: 'Comenzamos a desarrollar cada minijuego en archivos independientes de p5.js. En paralelo, fuimos incorporando personajes secundarios, distintos escenarios, animaciones y diálogos para darle vida a cada puesto del restaurante.' },
      etapa3: { titulo: 'Etapa 3 — Integración y ajustes finales',
        texto: 'En la última etapa, nos dedicamos a pulir los gráficos, los escenarios, las animaciones y los diálogos. También trabajamos sobre las transiciones que surgían al integrar todos los archivos en un único juego y sumamos los sonidos finales para completar la experiencia.' },
      fotos: { 2: ['https://i.postimg.cc/MHgsFtFS/Captura-de-pantalla-2026-12-11-013004.png'], 5: ['https://i.postimg.cc/c6qmmCrV/cm.webp', 'https://i.postimg.cc/qRzSDtvy/newleaf.jpg', 'https://i.postimg.cc/Cx72FCZR/papaloui.jpg'], 7: ['https://i.postimg.cc/L85t1jCg/zapo.jpg', 'https://i.postimg.cc/63vzGCQj/conejo.jpg', 'https://i.postimg.cc/1XKGpB1Q/zorro.jpg'], 9: ['https://i.postimg.cc/mZSCpmKx/Captura-de-pantalla-2026-12-11-014038.png', 'https://i.postimg.cc/SNvXH3dS/Captura-de-pantalla-2026-08-28-104347.png', 'https://i.postimg.cc/XqDJSBwQ/Captura-de-pantalla-2026-09-03-232333.png'], 11: ['https://i.postimg.cc/vTpstrrP/Captura-de-pantalla-2026-09-03-095728.png', 'https://i.postimg.cc/7Lxy9Yz3/Captura-de-pantalla-2026-09-04-102036.png'], 12: ['https://i.postimg.cc/KzWSmPH0/Captura-de-pantalla-2026-12-11-014747.png'] },
      paginasFoto: { 2: 'una', 5: 'tresA', 7: 'tresB', 9: 'tresColor', 11: 'dosA' } },

    // ---------- TP2 · EL ECO DEL HIELO ----------
    { titulo: 'El Eco\ndel Hielo', creditos: CREDITOS,
      concepto: { titulo: 'Concepto',
        texto: 'La propuesta consistía en crear una experiencia de videomapping en la que un edificio fuera invadido por una magia glacial. Buscábamos transformar su arquitectura en un universo de nieve, brillos y destellos, construyendo una atmósfera mágica, etérea y envolvente.' },
      referencias: { titulo: 'Referencias',
        texto: 'Entre nuestras referencias audiovisuales se encontraron *Bending Ice*, de Chris Noelle; *Cosmic Flow*, de Limelight; y el Sapporo Snow Festival. También nos inspiramos en la película *Frozen* (2013) y en las visuales e ilustraciones del álbum *Vespertine* (2001), de Björk.' },
      etapa1: { titulo: 'Etapa 1 — Construcción del espacio',
        texto: 'Comenzamos construyendo una maqueta de nuestro edificio a partir de figuras de telgopor. Luego, utilizamos estas formas como referencia para trabajar con inteligencia artificial y generar una imagen realista del edificio, situado en un entorno nocturno.' },
      etapa2: { titulo: 'Etapa 2 — Creación de las visuales',
        texto: 'Comenzamos a generar videos con ayuda de la inteligencia artificial, utilizando Google Flow. Luego, incorporamos y combinamos los distintos videos y recursos visuales en Resolume Arena, proyectándolos sobre la imagen del edificio que habíamos creado previamente. Durante todo el proceso buscamos construir una atmósfera glacial y etérea.' },
      etapa3: { titulo: 'Etapa 3 — Sonido y presentación final',
        texto: 'Una vez terminado el videomapping, realizamos los últimos ajustes en el diseño sonoro utilizando Adobe Premiere Pro. Además, editamos un video de proceso para acompañar y documentar el resultado final del proyecto.' },
      fotos: { 2: ['https://i.postimg.cc/9F5XT2Lw/hielobro.jpg', 'https://i.postimg.cc/4Nq6pmrc/BROASTA.jpg'], 5: ['https://i.postimg.cc/FRHdM4Mc/DSVFBGH.jpg', 'https://i.postimg.cc/6TJQpJmT/CFGH.jpg', 'https://i.postimg.cc/wBZMGmQm/sapo.jpg'], 7: ['https://i.postimg.cc/BbthQRK0/Whats-App-Image-2026-12-11-at-2-08-28-AM.jpg', 'https://i.postimg.cc/rpCZh1Td/edificio-base-jpg.jpg', 'https://i.postimg.cc/qBZbZBP8/Whats-App-Image-2026-12-11-at-2-08-27-AM.jpg'], 9: ['https://i.postimg.cc/kD3x3HN0/Captura-de-pantalla-2026-12-10-234650.png', 'https://i.postimg.cc/j5nXpy0S/Captura-de-pantalla-2026-12-11-021443.png', 'https://i.postimg.cc/SRr7Z6Jy/ugy.png'], 11: ['https://i.postimg.cc/FRbfkKjt/Captura-de-pantalla-2026-12-11-021658.png', 'https://i.postimg.cc/fywVchKh/Captura-de-pantalla-2026-12-11-021737.png'], 12: ['https://i.postimg.cc/3rs8QhGP/esrdtfygui.jpg'] },
      paginasFoto: { 2: 'dosB', 5: 'tresA', 7: 'tresB', 9: 'tresColor', 11: 'dosA' } },

    // ---------- TP3 · GALERÍA DE EMOCIONES ----------
    { titulo: 'Galería de\nEmociones', creditos: CREDITOS,
      concepto: { titulo: 'Concepto',
        texto: '*Galería de Emociones* es una instalación multimedial e interactiva que invita a explorar nueve emociones intangibles a través de imágenes y sonidos. La propuesta busca darles un lenguaje visual y sonoro a aquellas emociones que no podemos ver, pero que todos somos capaces de sentir.' },
      referencias: { titulo: 'Referencias',
        texto: 'Entre nuestros referentes se encuentra Refik Anadol, por sus visuales abstractas e inmersivas; *Scientific Emotions*, del colectivo Takt, por su exploración de las emociones desde el lenguaje audiovisual; y distintos proyectos de *Brainwave Art*, que nos inspiraron a investigar la relación entre la actividad cerebral, la tecnología y la expresión artística.' },
      etapa1: { titulo: 'Etapa 1 — Exploración de herramientas',
        texto: 'Comenzamos investigando y probando distintos modelos y recursos de ml5.js que podían servirnos para el proyecto. Muchos de ellos permitían detectar las manos de los usuarios, sus dedos y sus siluetas. Cada herramienta ofrecía posibilidades visuales diferentes que fuimos explorando e integrando en nuestra propuesta.' },
      etapa2: { titulo: 'Etapa 2 — Integración e interacción',
        texto: 'Luego, integramos los distintos recursos y modelos en p5.js, reuniéndolos en un único proyecto interactivo. También trabajamos en la creación de los sonidos utilizando la plataforma Omnichord, desarrollando una identidad sonora particular para cada una de las nueve emociones.' },
      etapa3: { titulo: 'Etapa 3 — Identidad visual y ajustes finales',
        texto: 'En la última etapa, nos enfocamos en definir la identidad visual del proyecto, ajustando las decisiones tipográficas y estéticas generales. También depuramos los sonidos y utilizamos inteligencia artificial para generar planos y visualizaciones que nos permitieran representar el espacio y la instalación.' },
      fotos: { 2: ['https://i.postimg.cc/RZMzvZ03/Captura-de-pantalla-2026-12-10-234848.png'], 5: ['https://i.postimg.cc/PxvgSLS9/refikkkkkk.jpg', 'https://i.postimg.cc/9fKSwmc0/Captura-de-pantalla-2026-12-11-022620.png', 'https://i.postimg.cc/hvb3YVTJ/eeseseses.jpg'], 7: ['https://i.postimg.cc/q7hDTP26/Whats-App-Image-2026-12-11-at-1-36-52-AM.jpg', 'https://i.postimg.cc/wjPF0wZW/Whats-App-Image-2026-12-11-at-1-36-52-AM-(1).jpg'], 9: ['https://i.postimg.cc/nLSsvWWZ/Captura-de-pantalla-2026-12-11-023337.png', 'https://i.postimg.cc/VNJsck7j/Captura-de-pantalla-2026-12-10-234941.png', 'https://i.postimg.cc/3Jkvn3hQ/Captura-de-pantalla-2026-12-11-023043.png'], 11: ['https://i.postimg.cc/cCbT2T67/Captura-de-pantalla-2026-12-11-023327.png', 'https://i.postimg.cc/FsPQsQkZ/Captura-de-pantalla-2026-12-11-023558.png', 'https://i.postimg.cc/SKC580RG/Captura-de-pantalla-2026-12-10-234924.png'], 12: ['https://i.postimg.cc/DwqdP7Qs/Captura-de-pantalla-2026-12-11-023851.png'] },
      paginasFoto: { 2: 'una', 5: 'tresA', 7: 'dosB', 9: 'tresColor', 11: 'tresB' } }
  ];

  // Atajos para escribir elementos de página
  const F_ = (x, y, w, r, rot, c, o) => ({ t: 'foto', x, y, w, r, rot, c, src: '', ...o });
  const TP_ = (x, y, w, rot, c) => ({ t: 'tape', x, y, w, rot, c });
  const ST_ = (x, y, text, k, c, rot) => ({ t: 'sticker', x, y, text, k, c, rot });
  const NT_ = (x, y, text, size, c, rot) => ({ t: 'note', x, y, text, size, c, rot });
  const SH_ = (k, x, y, w, c, o) => ({ t: 'shape', k, x, y, w, c, ...o });
  const DO_ = (k, x, y, w, rot, c) => ({ t: 'doodle', k, x, y, w, rot, c });
  const TX_ = (x, y, text, size, c) => ({ t: 'txt', x, y, text, size, c });
  const TI_ = (x, y, text, size, c) => ({ t: 'title', x, y, text, size, c });
  // Texto de booklet: título + párrafo que se acomoda solo (tamaño de letra y de título en u; lh = interlineado)
  const PA_ = (x, y, w, T, o) => ({ t: 'para', cls: 'bkt', x, y, w, size: 3.4, lh: 5.6, title: T.titulo, tsize: 5.4, text: [T.texto], ...o });

  /* Pliegos del álbum: cada referente tiene su composición (variaciones del mismo lenguaje: fotos con cinta,
     recortes, stickers y anotaciones). Medidas en u: la página mide 100 × 135. */
  function albumPages() {
    const P = (x, y, w, txt, o) => ({ t: 'para', cls: 'bkt', x, y, w, size: 3, lh: 5, text: [txt], ...o });
    const TG = (x, y, w, list, c) => ({ t: 'tags', x, y, w, list, c });
    const FO = (R, n, x, y, w, r, rot, c, o) => F_(x, y, w, r, rot, c, { label: R.fotos[n] ? R.fotos[n].obra : '', src: R.fotos[n] ? R.fotos[n].src : '', ...o });
    const HD = (i, R) => [`Referente ${two(i + 1)}`, R.nombre];
    const L = [
      // 01 · Refik Anadol: imagen fluida y protagonista, con círculos translúcidos superpuestos
      (R, i) => [
        { hd: HD(i, R), items: [TI_(9, 16, R.titulo, 8.6, 'k'), TG(9, 36, 82, R.disciplinas, 'a'),
          FO(R, 0, 8, 47, 84, 2.1, -1, 'a', { cut: 1 }), SH_('circle', 64, 38, 24, 'c', { op: .55 }), SH_('circle', 76, 50, 12, 'm', { op: .5 }),
          P(9, 93, 82, R.texto[0])] },
        { hd: HD(i, R), items: [P(9, 18, 82, R.texto[1]),
          FO(R, 1, 8, 82, 40, 4 / 3, -3, 'm', { frame: 1 }), FO(R, 2, 52, 85, 40, 4 / 3, 2, 'c', { cut: 1 }), TP_(20, 79, 14, -6, 'w'),
          ST_(55, 118, R.fotos[2] ? R.fotos[2].obra : '', 'tag', 'k', -2)].concat(R.notas.length ? [NT_(9, 124, R.notas.join(' · '), 2.5, 'a', -1)] : []) }],
      // 02 · Chris Noelle: frío y luminoso, celeste y blanco, la imagen arriba
      (R, i) => [
        { hd: HD(i, R), items: [FO(R, 0, 8, 17, 84, 2.3, 0, 'c', { frame: 1 }), TP_(40, 14, 20, -2, 'c'),
          TI_(9, 68, R.titulo, 8, 'k'), TG(48, 70, 44, R.disciplinas, 'c'), P(9, 89, 82, R.texto[0])] },
        { hd: HD(i, R), items: [P(9, 18, 82, R.texto[1]), DO_('star', 82, 82, 7, 10, 'c'),
          FO(R, 1, 9, 84, 40, 4 / 3, -2, 'c', { cut: 1 }), FO(R, 2, 52, 82, 38, 4 / 3, 3, 'a', { frame: 1 }), TP_(62, 79, 14, 8, 'w')] }],
      // 03 · Björk: collage orgánico, como un archivo musical personal
      (R, i) => [
        { hd: HD(i, R), items: [TI_(9, 16, R.titulo, 11, 'k'), DO_('wave', 58, 22, 26, 0, 'm'), TG(9, 33, 82, R.disciplinas, 'm'),
          FO(R, 0, 8, 44, 48, 1, -3, 'm', { cut: 1 }), FO(R, 1, 60, 46, 30, 3 / 4, 5, 'c', { frame: 1 }), TP_(66, 43, 14, 12, 'm'),
          P(9, 98, 82, R.texto[0], { lh: 4.8 })] },
        { hd: HD(i, R), items: [P(9, 18, 82, R.texto[1]),
          FO(R, 2, 50, 98, 42, 16 / 10, 2, 'a', { cut: 1 }), DO_('circle', 6, 104, 38, -4, 'm')]
          .concat(R.notas.length ? [ST_(10, 110, R.notas[0], 'pill', 'k', -3)] : []) }],
      // 04 · Brainwave Art: ondas, líneas y diagramas
      (R, i) => [
        { hd: HD(i, R), items: [TI_(9, 16, R.titulo, 8.6, 'k'), TG(9, 36, 82, R.disciplinas, 'k'),
          FO(R, 0, 8, 47, 84, 2.2, 0, 'k', { frame: 1 }), DO_('wave', 8, 96, 36, 0, 'a'), DO_('wave', 46, 98, 30, 0, 'm'), ST_(80, 95, 'EEG', 'tag', 'a', 4),
          P(9, 104, 82, R.texto[0])] },
        { hd: HD(i, R), items: [P(9, 18, 82, R.texto[1]),
          FO(R, 1, 8, 102, 38, 16 / 10, -2, 'a', { cut: 1 }), FO(R, 2, 52, 101, 38, 16 / 10, 2, 'm', { cut: 1 }), DO_('line', 30, 126, 40, 0, 'c')] }],
      // 05 · Memo Akten: formas fragmentadas y desplazadas
      (R, i) => [
        { hd: HD(i, R), items: [SH_('rect', 54, 42, 38, 'c2', { h: 40 }), SH_('rect', 8, 74, 24, 'm2', { h: 26 }),
          TI_(9, 16, R.titulo, 8.6, 'k'), TG(9, 36, 82, R.disciplinas, 'a'),
          FO(R, 0, 16, 48, 68, 16 / 10, 2, 'a', { cut: 1 }), P(9, 96, 82, R.texto[0])] },
        { hd: HD(i, R), items: [P(9, 18, 82, R.texto[1]),
          FO(R, 1, 8, 88, 30, 1, -3, 'm', { frame: 1 }), FO(R, 2, 46, 91, 46, 16 / 10, 2, 'c', { cut: 1 }), TP_(54, 88, 13, -8, 'w')]
          .concat(R.notas.length ? [NT_(46, 122, R.notas[0], 2.6, 'a', -1)] : []) }]
    ];
    const out = [ALBUM_PORTADA];
    REFERENTES.forEach((R, i) => {
      const [l, r] = L[i % L.length](R, i);
      l.no = two(2 * i + 1); r.no = two(2 * i + 2);
      out.push(l, r);
    });
    out.push({ no: '', items: [SH_('circle', 60, 92, 26, 'c2'), SH_('circle', 76, 108, 10, 'm')] });   // cierre (frente a la guarda final)
    return out;
  }

  /* Booklet de cada TP (12 páginas): 1 portada · 2 foto(s) · 3 concepto · 4 referencias · 5 fotos · 6 etapa 1 · 7 fotos
     · 8 etapa 2 · 9 fotos · 10 etapa 3 · 11 fotos · 12 foto y créditos. Mismo diseño para los tres, con los colores de cada TP.
     Las páginas de fotos usan uno de estos armados (paginasFoto): 'una' · 'dosA' · 'dosB' · 'tresA' · 'tresB' · 'tresColor'. */
  function bookletPages(T, X) {
    const { k1, k2, k3, sf, a, b, tp, n } = T;
    const bar = y => SH_('rect', 9, y, 12, k1, { h: 1.1 });                           // pequeña línea de color sobre cada título
    const src = (pg, i) => ({ src: ((X.fotos || {})[pg] || [])[i] || '' });           // foto i de la página pg (de BOOKLETS)
    const FOTO = {
      una: pg => ({ items: [F_(12, 10, 76, 4 / 3, 0, k1, { frame: 1, ...src(pg, 0) }), TP_(38, 7, 22, -2, 'w'), NT_(12, 80, 'Anotación…', 3.6, k2, -2),
        DO_('line', 12, 88, 26, -2, k1), ST_(64, 82, 'Concepto', 'pill', 'k', -3)] }),
      dosA: pg => ({ items: [F_(8, 10, 46, 3 / 4, -2, k1, { frame: 1, ...src(pg, 0) }), F_(50, 40, 42, 1, 3, k2, { cut: 1, ...src(pg, 1) }),
        TP_(22, 7, 15, 3, tp), TP_(62, 37, 13, -10, 'w'), SH_(b, 60, 10, 24, sf)] }),
      dosB: pg => ({ items: [F_(9, 10, 50, 4 / 3, -2, k1, { frame: 1, ...src(pg, 0) }), F_(46, 47, 46, 4 / 3, 3, k2, { frame: 1, ...src(pg, 1) }),
        TP_(26, 7, 16, -3, tp), TP_(62, 44, 14, 6, 'w'), SH_('circle', 12, 74, 9, sf)] }),
      tresA: pg => ({ items: [F_(8, 10, 38, 1, -3, k1, { frame: 1, ...src(pg, 0) }), F_(52, 18, 40, 4 / 3, 3, k2, { cut: 1, ...src(pg, 1) }),
        F_(24, 56, 40, 3 / 2, -2, k3, { frame: 1, ...src(pg, 2) }), TP_(20, 7, 14, -6, tp), TP_(64, 15, 13, 8, 'w'), DO_('wave', 70, 82, 22, 0, k1)] }),
      tresB: pg => ({ items: [F_(9, 9, 42, 3 / 4, -2, k2, { frame: 1, ...src(pg, 0) }), F_(54, 12, 36, 1, 3, k1, { cut: 1, ...src(pg, 1) }),
        F_(50, 54, 40, 4 / 3, -3, k3, { frame: 1, ...src(pg, 2) }), TP_(22, 6, 15, 4, 'w'), TP_(64, 51, 13, -8, tp), SH_('circle', 14, 78, 8, sf)] }),
      tresColor: pg => ({ bg: k1, items: [F_(8, 9, 44, 4 / 3, -2, 'w', { frame: 1, ...src(pg, 0) }), F_(54, 26, 38, 1, 3, k2, { frame: 1, ...src(pg, 1) }),
        F_(12, 56, 40, 3 / 2, 2, 'k', { frame: 1, ...src(pg, 2) }), TP_(22, 6, 15, -4, 'w'), TP_(66, 23, 12, 8, 'w')] })
    };
    const fotoPg = pg => FOTO[(X.paginasFoto || {})[pg] || 'tresA'](pg);
    const cr = X.creditos || [];
    return [
      // 1 · Portada (con los créditos)
      { items: [SH_(a, 52, 6, 42, k1), SH_('rect', 0, 84, 100, sf, { h: 16 }), TI_(9, 14, X.titulo || T.ttl, 9, 'k'), TX_(9, 46, 'Booklet\nMultimedia II', 2.6, 'k'),
        TX_(9, 59, cr.join('\n'), 2.6, 'k'),
        ST_(9, 89, 'TP 0' + n, 'pill', 'k', -2), NT_(46, 90, 'Un archivo personal', 3.4, k2, -2)] },
      fotoPg(2),                                                                         // 2 · Fotografía(s)
      { items: [bar(10), PA_(9, 14, 80, X.concepto), SH_(b, 66, 70, 22, sf), SH_(a, 76, 78, 10, k1)] },              // 3 · Concepto
      { items: [bar(10), PA_(9, 14, 80, X.referencias), DO_('star', 80, 76, 8, 12, k2), SH_('circle', 68, 80, 7, sf)] },   // 4 · Referencias
      fotoPg(5),                                                                         // 5 · Fotografías
      { items: [bar(10), PA_(9, 14, 82, X.etapa1)] },                                    // 6 · Etapa 1
      fotoPg(7),                                                                         // 7 · Fotografías
      { items: [bar(10), PA_(9, 14, 80, X.etapa2), SH_(a, 72, 79, 16, sf), DO_('arrow', 12, 82, 20, -6, k2)] },      // 8 · Etapa 2
      fotoPg(9),                                                                         // 9 · Fotografías
      { items: [bar(10), PA_(9, 14, 80, X.etapa3), SH_('circle', 78, 80, 10, k1)] },     // 10 · Etapa 3
      fotoPg(11),                                                                        // 11 · Fotografías
      // 12 · Fotografía (la de siempre) y créditos
      { items: [F_(30, 12, 40, 3 / 4, -3, k1, { frame: 1, ...src(12, 0) }), TP_(46, 9, 14, 3, tp),
        TX_(10, 76, 'Créditos\nMultimedia II · TP 0' + n + (cr.length ? '\n' + cr.slice(0, 2).join(' · ') + (cr.length > 2 ? '\n' + cr.slice(2).join(' · ') : '') : ''), 2.4, 'k'),
        SH_(a, 70, 70, 22, k2)] }
    ];
  }

  // Las 12 páginas interiores de un booklet (cuadradas, 100 × 100)
  function bkPages(T) {
    if (BOOKLETS[T.n - 1]) return bookletPages(T, BOOKLETS[T.n - 1]);   // cada TP con su propio contenido (BOOKLETS)
    const { k1, k2, k3, sf, a, b, tp, ttl, n } = T;
    return [
      { items: [SH_(a, 52, 6, 42, k1), SH_('rect', 0, 84, 100, sf, { h: 16 }), TI_(9, 14, ttl, 9, 'k'), TX_(9, 62, 'Booklet\nMultimedia II', 2.6, 'k'),
        ST_(9, 89, 'TP 0' + n, 'pill', 'k', -2), NT_(46, 90, 'Un archivo personal', 3.4, k2, -2)] },
      { items: [F_(12, 10, 76, 4 / 3, 0, k1, { frame: 1 }), TP_(38, 7, 22, -2, 'w'), NT_(12, 80, 'Anotación…', 3.6, k2, -2),
        DO_('line', 12, 88, 26, -2, k1), ST_(64, 82, 'Concepto', 'pill', 'k', -3)] },
      { items: [TI_(9, 12, 'Concepto', 6, 'k'), TX_(9, 34, 'Texto breve del proyecto.\nReemplazar por el contenido\nde este trabajo.', 2.6, 'k'),
        SH_(b, 62, 62, 30, sf), SH_(a, 70, 70, 14, k1), DO_('arrow', 12, 78, 22, -8, k2)] },
      { items: [F_(10, 14, 50, 1, -2, k1, { cut: 1 }), F_(46, 50, 44, 4 / 3, 4, k2, { frame: 1 }), TP_(24, 11, 16, 5, tp), TP_(60, 47, 14, -10, 'w'),
        ST_(10, 72, 'Proceso', 'tag', k2, 2), NT_(10, 84, 'Anotación…', 3.4, 'k', -2)] },
      { items: [SH_(a, 8, 10, 70, sf), F_(40, 36, 42, 1, 3, k2, { frame: 1 }), TP_(55, 33, 14, 4, 'w'), NT_(10, 86, 'Anotación…', 3.4, k2, -2)] },
      { items: [F_(8, 12, 38, 1, -3, k1, { frame: 1 }), F_(52, 22, 40, 4 / 3, 3, k2, { cut: 1 }), F_(24, 58, 40, 3 / 2, -2, k3, { frame: 1 }),
        ST_(70, 66, 'Detalle', 'tag', k1, 3), DO_('wave', 60, 82, 28, 0, k1)] },
      { items: [DO_('circle', 14, 30, 64, -4, k2), NT_(24, 40, 'Anotación…', 7, k1, -3), SH_('circle', 72, 78, 12, k2), DO_('star', 20, 72, 9, 12, 'k')] },
      { items: [F_(8, 10, 54, 1, -2, k1, { cut: 1 }), F_(44, 44, 48, 4 / 3, 4, k2, { frame: 1 }), TP_(25, 7, 16, -4, tp), TP_(62, 41, 13, 12, 'w'),
        ST_(10, 76, 'Referencia', 'pill', 'k', -3)] },
      { bg: k1, items: [TI_(9, 12, 'Proceso', 8, 'w'), SH_('circle', 56, 26, 36, sf), SH_(b, 14, 58, 26, k2), F_(52, 54, 36, 4 / 3, -3, 'k', { frame: 1 }), TP_(62, 51, 14, 6, 'w')] },
      { items: [F_(8, 16, 84, 16 / 10, 0, k2, { cut: 1 }), TP_(40, 13, 18, -2, tp), ST_(8, 76, 'Resultado', 'pill', k1, -2),
        TX_(8, 86, 'Texto breve del resultado.', 2.4, 'k'), SH_('circle', 78, 78, 12, k1)] },
      { items: [SH_('rect', 8, 10, 38, k1, { h: 38 }), SH_(a, 50, 10, 38, k2), SH_(b, 8, 52, 38, sf), SH_('rect', 50, 52, 38, k3, { h: 38 }), ST_(32, 44, 'Detalle', 'pill', 'w', -3)] },
      { items: [F_(30, 12, 40, 3 / 4, -3, k1, { frame: 1 }), TP_(46, 9, 14, 3, tp), TX_(10, 78, 'Créditos\nMultimedia II · TP 0' + n, 2.4, 'k'), SH_(a, 70, 70, 22, k2)] }
    ];
  }

  /* ===== CUBO ===== */
  const COL = { M, C, A, W };
  const PAT = ['MMWMMCAMM', 'WAWWMWCWW', 'AACWAAACA', 'MCMAMMMCW', 'CWCCCWWCC', 'CACAWACMC'];
  const SOLVED = [M, W, A, '#FFB0DB', C, '#A3ADFF'];
  const ORDER = [4, 1, 3, 5, 7, 0, 2, 6, 8];
  const FACES = ['rF', 'rB', 'rR', 'rL', 'rU', 'rD'];

  /* 24 orientaciones posibles de un cubo: al soltarlo queda siempre apoyado en la repisa */
  const ROTS = (() => {
    const key = q => [q.m11, q.m12, q.m13, q.m21, q.m22, q.m23, q.m31, q.m32, q.m33].map(Math.round).join();
    const clean = q => new DOMMatrix([Math.round(q.m11) + 0, Math.round(q.m12) + 0, Math.round(q.m13) + 0, 0,
      Math.round(q.m21) + 0, Math.round(q.m22) + 0, Math.round(q.m23) + 0, 0,
      Math.round(q.m31) + 0, Math.round(q.m32) + 0, Math.round(q.m33) + 0, 0, 0, 0, 0, 1]);
    const seen = new Map([[key(new DOMMatrix()), new DOMMatrix()]]);
    const gens = [new DOMMatrix().rotateAxisAngle(1, 0, 0, 90), new DOMMatrix().rotateAxisAngle(0, 1, 0, 90)];
    let frontier = [...seen.values()];
    while (frontier.length) {
      const next = [];
      for (const q of frontier) for (const g of gens) {
        const n = clean(g.multiply(q)), k = key(n);
        if (!seen.has(k)) { seen.set(k, n); next.push(n); }
      }
      frontier = next;
    }
    return [...seen.values()];
  })();
  const dot = (a, b) => a.m11 * b.m11 + a.m12 * b.m12 + a.m13 * b.m13 + a.m21 * b.m21 + a.m22 * b.m22 + a.m23 * b.m23 + a.m31 * b.m31 + a.m32 * b.m32 + a.m33 * b.m33;
  const snap = q => ROTS.reduce((best, c) => dot(c, q) > dot(best, q) ? c : best);

  /* ===== OBJETOS DEL ESTANTE ===== */
  const cd = (n, x, dx, spine, ink, cover) => {
    const [t, d] = CDS[n - 1];
    return { cd: 1, dbl: 'cd', n, id: 'tp' + n, name: 'TP 0' + n, x, y: 520, T: 22, H: 224, D: 254, dx, spine, ink, cover,
      label: `<b>TP 0${n}</b><i>MULTIMEDIA II</i>`,
      coverHtml: `<small>Multimedia II</small><strong>0${n}</strong><em>${t.toUpperCase()}</em>`,
      backHtml: `<div class="sheet"><h4>TP 0${n} · ${t}</h4><p>${d}</p></div>` };
  };
  const TAPE_BACK = '<div class="bk"><i class="sc a"></i><i class="sc b"></i><i class="sc c"></i><i class="sc d"></i>' +
    '<div class="bwin"><i class="rl2"></i><i class="rl2 r"></i></div><div class="trap"></div><i class="hl l"></i><i class="hl r"></i></div>';
  const tape = (i, [id, name, lbl, shell, ink, acc]) => ({ cd: 1, tape: 1, dbl: 'tape', id, name, x: 300 + i * 22, y: 650, T: 18, H: 76, D: 114, dx: (i - 2) * 80,
    spine: shell, ink, cover: shell, cink: ink, label: lbl,
    coverHtml: `<div class="lab" style="border-top-color:${acc}">${name}</div><div class="win"><i class="rl"></i><i class="rl r"></i></div>`,
    backHtml: TAPE_BACK });

  const NOTE_BACK = '<div class="bn"><svg viewBox="0 0 62 80" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    `<path d="M13 4L14.5 7.9L18.7 8.2L15.5 10.8L16.5 14.9L13 12.6L9.5 14.9L10.5 10.8L7.3 8.2L11.5 7.9Z" stroke="${M}" stroke-width="1.3"/>` +
    `<path d="M23 5l3.2-2M25 10.5h4.5M23 16l3.2 2" stroke="${A}" stroke-width="1.2"/>` +
    `<path d="M6 69q3.5-4 7 0t7 0t7 0t7 0t7 0" stroke="${A}" stroke-width="1.2"/>` +
    `<circle cx="52" cy="74" r="1.6" fill="${M}" stroke="none"/></svg>` +
    '<p class="t1">Acá iba una<br>idea brillante…</p><p class="t2">Todavía está<br>en proceso.</p></div>';

  // Bloc de notas: dbl:'note' → con doble clic abre su sección (el clic simple lo extrae y gira como siempre)
  const pad = (x, top, dx) => ({ ext: 1, dbl: 'note', id: 'cuaderno', name: 'Bloc de notas', x, y: 250, T: 4, H: 80, D: 62, ry: -28, dx, osc: 1.9,
    spine: W, edge: '#d9d9d9', label: '', coverHtml: '',
    cover: `linear-gradient(${top} 0 0) 0 0/100% 16% no-repeat,repeating-linear-gradient(${W} 0 8px,#dedede 8px 9px)`,
    back: `repeating-linear-gradient(${W} 0 8px,#dedede 8px 9px)`,
    backHtml: NOTE_BACK });

  /* Tapa y contratapa del álbum: las MISMAS en la estantería y en el libro cerrado */
  const ALBUM_COVER = `radial-gradient(circle at 30% 35%,${M} 0 26%,transparent 26.5%),radial-gradient(circle at 62% 60%,${A} 0 30%,transparent 30.5%),radial-gradient(circle at 72% 26%,${C} 0 14%,transparent 14.5%),${G}`;
  const ALBUM_BACK =
    `radial-gradient(circle at 62% 53%,${W} 0 4%,transparent 4.5%),` +
    `radial-gradient(circle at 84% 20%,${K} 0 5%,transparent 5.5%),` +
    `radial-gradient(circle at 16% 18%,transparent 0 5%,${K} 5.5% 6.5%,transparent 7%),` +
    `radial-gradient(circle at 34% 30%,${M} 0 17%,transparent 17.5%),` +
    `radial-gradient(circle at 24% 72%,${C} 0 12%,transparent 12.5%),` +
    `radial-gradient(circle at 68% 58%,${A} 0 27%,transparent 27.5%),` +
    `repeating-linear-gradient(90deg,${K} 0 2px,transparent 2px 4px) 90% 95%/30px 11px no-repeat,${G}`;

  const OBJECTS = [
    cd(1, 563, -100, M, K, CD_COVERS[0]),
    cd(2, 589, 0, C, K, CD_COVERS[1]),
    cd(3, 615, 100, A, W, CD_COVERS[2]),
    ...TOOLS.map((t, i) => tape(i, t)),
    { ext: 1, dbl: 'book', id: 'album', name: 'Álbum de referencias', label: 'Referencias', pill: 1, x: 60, y: 400, T: 58, H: 176, D: 156, ry: -16, dx: 50, osc: 1.45,
      ink: K, cink: K, edge: K, pages: G,
      spine: `linear-gradient(${K} 0 0) 0 0/100% 12% no-repeat,linear-gradient(${M} 0 33%,${C} 0 66%,${A} 0)`,
      cover: ALBUM_COVER, back: ALBUM_BACK },
    pad(530, M, 0),
    { id: 'auriculares', kind: 'phones', x: 630, y: 250, T: 112, H: 124, D: 112 },
    { id: 'camara', label: '', x: 1000, y: 300, T: 116, H: 72, D: 52, ry: -18, spine: `linear-gradient(${G} 0 0) 0 0/100% 22% no-repeat,${K}`,
      cover: K, pages: G, edge: K, coverHtml: '', spineRaw: '<i class="lens"></i><i class="btn"></i>' },
    { id: 'gato', kind: 'cat', x: 830, y: 150, T: 68, H: 76 },
    { id: 'pelota', kind: 'sphere', x: 1030, y: 470, T: 60, H: 60, hi: '#FFC2E3', bc: M, lo: '#E03C93' },
    { id: 'cubo', kind: 'cube', x: 800, y: 520, T: 60, H: 60 },
    { id: 'planta', kind: 'plant', x: 760, y: 650, T: 52, H: 100 }
  ];

  /* Datos que usa el estudio de sonido (parte 2 del JavaScript) */
  window.ARCHIVO_DATA = { TOOLS, M, C, A, K, W, G, V };

  /* ===== CONSTRUCCIÓN DE OBJETOS ===== */
  const stage = document.getElementById('stage');
  let zTop = 10;

  function renderPlant(el) {
    for (let i = 1; i <= MAX_STAGE; i++) el.classList.toggle('g' + i, STATE.plantStage >= i);
  }

  function build(o) {
    const r = document.createElement('div');
    r.className = 'at obj ' + (o.cd ? 'cd-slot' + (o.tape ? ' tape' : '') : o.ext ? 'ext' : (o.kind === 'cube' ? '' : 'item')) + (o.kind ? ' ' + o.kind : '');
    r.tabIndex = 0; r.setAttribute('role', 'button'); r.dataset.id = o.id;
    r.setAttribute('aria-label', o.name || (CONTENT[o.id] && CONTENT[o.id].title) || o.id);
    const v = (k, val) => r.style.setProperty('--' + k, val);
    v('x', o.x); v('y', o.y); v('T', o.T + 'px'); v('H', o.H + 'px'); v('D', (o.D || o.T) + 'px');

    if (o.kind === 'sphere') { v('hi', o.hi); v('bc', o.bc); v('lo', o.lo); r.innerHTML = '<div class="mv ball"></div>'; return r; }
    if (o.kind === 'phones') { r.innerHTML = '<div class="mv"><i class="band"></i><i class="cup l"></i><i class="cup r"></i></div>'; return r; }
    if (o.kind === 'cat') {
      r.innerHTML = '<div class="mv"><i class="tail"></i><div class="bd"><i class="bl"></i></div><i class="pw l"></i><i class="pw r"></i>' +
        '<div class="hw"><i class="ea l"></i><i class="ea r"></i>' +
        '<div class="hd"><i class="ey l"></i><i class="ey r"></i><i class="br l"></i><i class="br r"></i><i class="mz"></i><i class="ns"></i><i class="mo"></i><i class="ck l"></i><i class="ck r"></i></div>' +
        '<svg class="vein" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round">' +
        '<path d="M3 10A9.5 9.5 0 0 0 10 3"/><path d="M3 10A9.5 9.5 0 0 0 10 3" transform="translate(24 0) scale(-1 1)"/>' +
        '<path d="M3 10A9.5 9.5 0 0 0 10 3" transform="translate(0 24) scale(1 -1)"/><path d="M3 10A9.5 9.5 0 0 0 10 3" transform="translate(24 24) scale(-1 -1)"/>' +
        '</g></svg></div></div>';
      return r;
    }
    if (o.kind === 'cube') {
      v('shr', '16px');
      r.innerHTML = '<div class="mv"><div class="rv"><div class="rb">' +
        FACES.map((f, i) => `<div class="rf ${f}">${[...PAT[i]].map(ch => `<i style="background:${COL[ch]}"></i>`).join('')}</div>`).join('') +
        '</div></div></div>';
      setupCube(r);
      return r;
    }
    if (o.kind === 'plant') {
      const L = (c, w, h, by, rr, d = 0) => `<i class="lf ${c}" style="--w:${w}px;--h:${h}px;--by:${by}px;--r:${rr}deg;--d:${d}s"></i>`;
      r.innerHTML = '<div class="mv"><i class="pot"></i><i class="soil"></i><div class="pf"><i class="stem"></i>' +
        L('s1', 15, 23, 12, -36) + L('s1', 15, 23, 12, 36, .1) +
        L('s2', 17, 27, 21, -62) + L('s2', 17, 27, 21, 62, .1) + L('s2', 13, 21, 28, 0, .2) +
        L('s3', 13, 20, 17, -84) + L('s3', 13, 20, 17, 84, .1) + L('s3', 18, 31, 33, -28, .2) + L('s3', 18, 31, 33, 28, .3) +
        '<i class="fl"></i></div><i class="rim"></i></div>' +
        '<div class="can"><i class="cb"></i><i class="ch"></i><i class="cs"></i><i class="cr"></i></div>' +
        [18, 22, 26, 30, 34].map((l, i) => `<i class="dr" style="--dl:${l}px;--dd:${(.85 + i * .12).toFixed(2)}s"></i>`).join('');
      renderPlant(r);
      return r;
    }

    // Caja 3D: lomo (frente), cola, tapa, contratapa, arriba y abajo
    const ry = o.ry ?? (o.cd ? 0 : -12);
    v('spine', o.spine); v('ink', o.ink || K); v('cink', o.cink || o.ink || K);
    v('cover', o.cover || o.spine); v('pages', o.pages || W); v('back', o.back || o.spine); v('edge', o.edge || o.spine);
    v('shr', Math.round(Math.abs(Math.sin(ry * Math.PI / 180)) * (o.D || o.T)) + 'px');
    if (o.dx !== undefined) v('open-dx', o.dx + 'px');
    if (o.osc) v('osc', o.osc);
    r.innerHTML = `<div class="box">
      <div class="f spine">${o.spineRaw || `<span class="${o.pill ? 'pill' : ''}">${o.label}</span>`}</div>
      <div class="f rear"></div>
      <div class="f cover">${o.coverHtml ?? `<em>${o.label}</em>`}</div>
      <div class="f pback">${o.backHtml || ''}</div>
      <div class="f top"></div><div class="f bottom"></div></div>`;
    const box = r.querySelector('.box');
    box.style.setProperty('--ry', ry + 'deg');

    if (o.cd || o.ext) {
      /* Sistema común de CDs, cassettes, álbum y bloc: lomo → portada (extraído) → contratapa → lomo.
         El ángulo se acumula (nunca "rebobina"). */
      const STEPS = [-90, -270, -360 + ry];
      let state = 0, cyc = 0, lastClick = 0;
      const turn = () => {
        const angle = -360 * cyc + STEPS[state];
        state = (state + 1) % 3; if (state === 0) cyc++;
        box.style.setProperty('--ry', angle + 'deg');
        r.classList.toggle('is-open', state !== 0);
        clearTimeout(r._t); r.style.zIndex = ++zTop;
        if (state === 0) r._t = setTimeout(() => { r.style.zIndex = ''; }, 1000);
        if (state === 1) openPanel(o.id); else if (state === 0) closePanel();
      };
      const rest = () => {   // vuelve el objeto a la repisa (si el primer clic de un doble clic lo había extraído)
        clearTimeout(r._t); state = 0;
        box.style.setProperty('--ry', (-360 * cyc + ry) + 'deg');
        r.classList.remove('is-open');
        r._t = setTimeout(() => { r.style.zIndex = ''; }, 1000);
      };
      const act = () => {
        if (o.dbl) {   // álbum, CD, bloc o cassette: dos clics seguidos (menos de 0.42 s) abren su sección
          const now = performance.now();
          if (now - lastClick < 420) {
            lastClick = 0; rest(); closePanel();
            if (o.dbl === 'book') openBook(r); else if (o.dbl === 'note') openNote(r); else if (o.dbl === 'tape') openTape(o, r); else openCD(o.n, r);
            return;
          }
          lastClick = now;
        }
        turn();
      };
      r.addEventListener('click', act);
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    }
    return r;
  }

  /* ===== CUBO RUBIK ===== */
  function setupCube(r) {
    const rb = r.querySelector('.rb'), faces = [...r.querySelectorAll('.rf')];
    let m = new DOMMatrix(), clicks = 0, n = 0, drag = null;
    const draw = anim => { rb.style.transition = anim ? 'transform .6s cubic-bezier(.2,.8,.2,1)' : 'none'; rb.style.transform = m.toString(); };
    draw(false);

    const paint = () => {
      const done = Math.floor(9 * n / CUBE_STEPS);
      faces.forEach((f, fi) => [...f.children].forEach((st, j) => {
        st.style.background = ORDER.indexOf(j) < done ? SOLVED[fi] : COL[PAT[fi][j]];
      }));
    };
    const sparkle = () => {
      const cols = [M, C, A];
      for (let i = 0; i < 10; i++) {
        const s = document.createElement('i'), ang = Math.random() * 6.283, rad = 42 + Math.random() * 26;
        s.className = 'spk';
        s.style.cssText = `left:calc(50% + ${Math.cos(ang) * rad}px);top:calc(50% + ${Math.sin(ang) * rad}px);` +
          `--s:${7 + Math.random() * 7}px;--sc:${cols[i % 3]};--sd:${(Math.random() * .55).toFixed(2)}s`;
        r.append(s); setTimeout(() => s.remove(), 1900);
      }
    };
    const tap = () => {
      const ax = clicks++ % 3 === 2 ? [1, 0, 0, -90] : [0, 1, 0, -90];
      m = snap(new DOMMatrix().rotateAxisAngle(...ax).multiply(m));
      draw(true);
      n = n >= CUBE_STEPS ? 0 : n + 1;
      paint();
      if (n === CUBE_STEPS) sparkle();
      closePanel(); openPanel('cubo');
    };

    r.addEventListener('pointerdown', e => {
      e.stopPropagation();
      moved = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { r.setPointerCapture(e.pointerId); } catch (_) {}
    });
    r.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) { drag.moved = true; r.classList.add('held'); }
      drag.x = e.clientX; drag.y = e.clientY;
      m = new DOMMatrix().rotate(-dy * 0.8, dx * 0.8, 0).multiply(m);
      draw(false);
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasDrag = drag.moved || e.type === 'pointercancel';
      drag = null; r.classList.remove('held');
      if (wasDrag) { m = snap(m); draw(true); } else tap();
    };
    r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
    r.addEventListener('click', e => e.stopPropagation());
    r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
  }

  OBJECTS.forEach(o => {
    const el = build(o);
    if (o.id === 'camara') {
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); camTap(el); } });
    } else if (o.id === 'auriculares') {
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); phTap(el); } });
    } else if (!o.cd && !o.ext && o.kind !== 'cube') {
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el); } });
    }
    stage.append(el);
  });

  /* ===== SONIDOS (sintetizados: sin archivos ni copyright; solo suenan al tocar) ===== */
  let ac;
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(type, f0, f1, f2, d, vol, bp) {
    const a = ctx(), t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    let n = o; o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + d * .3); o.frequency.linearRampToValueAtTime(f2, t + d);
    if (bp) {
      n = a.createBiquadFilter(); n.type = 'bandpass'; n.Q.value = 2;
      n.frequency.setValueAtTime(900, t); n.frequency.linearRampToValueAtTime(1800, t + d * .4); n.frequency.linearRampToValueAtTime(900, t + d);
      o.connect(n);
    }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .04); g.gain.linearRampToValueAtTime(0, t + d);
    n.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
  }
  const meow = p => CONTENT.gato.audio ? new Audio(CONTENT.gato.audio).play().catch(() => {}) : tone('sawtooth', 420 * p, 820 * p, 480 * p, .55, .7, 1);
  const grr = () => tone('sawtooth', 300, 360, 220, .45, .5, 1);
  const boing = (f, vol = .35) => tone('sine', f * .7, f * 1.5, f, .25, vol, 0);
  function splash() {
    const a = ctx(), t = a.currentTime, len = Math.floor(a.sampleRate * .9), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .15); g.gain.linearRampToValueAtTime(0, t + .9);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }

  /* ===== GRACIAS DE LOS OBJETOS SORPRESA ===== */
  const anim = (el, cls, group) => { group.forEach(c => el.classList.remove(c)); void el.offsetWidth; el.classList.add(cls); };

  function bounce(it) {
    const mv = it.querySelector('.mv');
    if (it._b) it._b.cancel();
    (it._bt || []).forEach(clearTimeout);
    const HS = [74, 44, 25, 12, 5], durs = HS.map(h => 540 * Math.sqrt(h / HS[0]));
    const total = durs.reduce((a, b) => a + b, 0) + 90;
    const kf = [{ offset: 0, transform: 'translateY(0) scale(1,1)', easing: 'ease-out' }], land = [0];
    let t = 0;
    HS.forEach((h, i) => {
      const sq = .04 + .1 * h / HS[0];
      kf.push({ offset: (t + durs[i] / 2) / total, transform: `translateY(${-h}px) scale(.97,1.04)`, easing: 'ease-in' });
      t += durs[i]; land.push(t);
      kf.push({ offset: t / total, transform: `translateY(0) scale(${1 + sq},${1 - sq})`, easing: 'ease-out' });
    });
    kf.push({ offset: 1, transform: 'translateY(0) scale(1,1)' });
    it._b = mv.animate(kf, { duration: total });
    it._bt = [setTimeout(() => boing(400, .28), 0),
      ...land.slice(1).map((tm, i) => setTimeout(() => boing(380 - i * 45, Math.max(.08, .38 - i * .07)), tm))];
  }

  let catN = 0, catT;
  function heart(it) {
    const h = document.createElement('span');
    h.className = 'heart'; h.textContent = '♥';
    h.style.left = (-8 + Math.random() * 92) + '%'; h.style.top = (-10 + Math.random() * 30) + 'px';
    h.style.fontSize = (14 + Math.random() * 6) + 'px'; h.style.setProperty('--dx', (Math.random() * 20 - 10) + 'px');
    it.append(h); setTimeout(() => h.remove(), 1100);
  }

  const ACT = {
    gato: it => {
      catN++; clearTimeout(catT);
      const mad = catN >= CAT_ANGRY_AT;
      it.classList.toggle('happy', catN >= 3 && !mad);
      it.classList.toggle('angry', mad);
      if (mad) { grr(); anim(it, 'shake', ['hop', 'shake']); }
      else {
        meow(1 + (Math.random() - .5) * .25);
        anim(it, 'hop', ['hop', 'shake']);
        anim(it, catN >= 3 ? 'sway' : 'tilt', ['tilt', 'sway']);
        if (catN >= 3) { heart(it); if (catN >= 6) setTimeout(() => heart(it), 160); }
      }
      catT = setTimeout(() => { catN = 0; it.classList.remove('happy', 'angry'); }, mad ? 4200 : CAT_RESET);
    },
    pelota: it => bounce(it),
    planta: it => {
      if (it._w) return;
      it._w = true; it.classList.add('watering');
      setTimeout(splash, 850);
      setTimeout(() => {
        if (STATE.plantStage < MAX_STAGE) { STATE.plantStage++; renderPlant(it); }
        if (STATE.plantStage === MAX_STAGE) setTimeout(() => anim(it, 'joy', ['joy']), 700);
      }, 1300);
      setTimeout(() => { it.classList.remove('watering'); it._w = false; }, 2600);
    }
  };

  /* ===== ZOOM Y DESPLAZAMIENTO ===== */
  const vp = document.getElementById('viewport'), world = document.getElementById('world');
  let s = 1, tx = 0, ty = 0, minS = 0.3, maxS = 4;
  const limit = (v, a, b) => Math.min(b, Math.max(a, v));
  const apply = () => { world.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };

  function clampPan() {
    const vw = vp.clientWidth, vh = vp.clientHeight, w = STAGE.w * s, h = STAGE.h * s;
    tx = w <= vw - 2 * MARGIN ? (vw - w) / 2 : limit(tx, vw - w - MARGIN, MARGIN);
    ty = h <= vh - 2 * MARGIN ? (vh - h) / 2 : limit(ty, vh - h - MARGIN, MARGIN);
  }
  function zoomAt(f, px, py) {
    const ns = limit(s * f, minS, maxS), k = ns / s;
    tx = px - (px - tx) * k; ty = py - (py - ty) * k; s = ns; clampPan(); apply();
  }
  function home(animate) {
    const vw = vp.clientWidth, vh = vp.clientHeight, fit = Math.min(vw / STAGE.w, vh / STAGE.h) * 0.94;
    minS = fit * 0.75; maxS = fit * 5;
    const narrow = vw < 700;
    s = narrow ? vw / 780 : fit;
    const cx = narrow ? 600 : STAGE.w / 2, cy = narrow ? 390 : STAGE.h / 2;
    tx = vw / 2 - cx * s; ty = vh / 2 - cy * s; clampPan();
    if (!animate) world.classList.add('dragging');
    apply(); void world.offsetWidth; world.classList.remove('dragging');
  }

  vp.addEventListener('wheel', e => {
    e.preventDefault();
    zoomAt(Math.exp(-(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY) * 0.0018), e.clientX, e.clientY);
  }, { passive: false });

  const ptrs = new Map();
  let moved = false, startPt = null, lastDist = 0;
  const pts = () => [...ptrs.values()];
  const dist = () => { const [a, b] = pts(); return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  vp.addEventListener('pointerdown', e => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) { moved = false; startPt = { x: e.clientX, y: e.clientY }; }
    lastDist = dist();
  });
  window.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) {
      if (!moved && Math.hypot(e.clientX - startPt.x, e.clientY - startPt.y) < 5) return;
      moved = true; world.classList.add('dragging'); tx += dx; ty += dy; clampPan(); apply();
    } else if (ptrs.size === 2) {
      moved = true; world.classList.add('dragging');
      const [a, b] = pts(), d = dist();
      zoomAt(d / lastDist, (a.x + b.x) / 2, (a.y + b.y) / 2); lastDist = d;
    }
  });
  const endPtr = e => { ptrs.delete(e.pointerId); if (!ptrs.size) world.classList.remove('dragging'); };
  window.addEventListener('pointerup', endPtr); window.addEventListener('pointercancel', endPtr);

  document.querySelectorAll('#zoom button').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.z;
    if (a === 'home') return home(true);
    zoomAt(a === 'in' ? ZOOM_STEP : 1 / ZOOM_STEP, vp.clientWidth / 2, vp.clientHeight / 2);
  }));
  window.addEventListener('keydown', e => {
    if (fotoOpen || bookOpen || cdOpen || noteOpen || tapeOpen || STATE.studioOpen) return;   // con una sección abierta, las teclas son de esa sección
    const cx = vp.clientWidth / 2, cy = vp.clientHeight / 2;
    if (e.key === '+' || e.key === '=') zoomAt(ZOOM_STEP, cx, cy);
    if (e.key === '-') zoomAt(1 / ZOOM_STEP, cx, cy);
    if (e.key === '0') home(true);
    if (e.key === 'Escape') closePanel();
  });
  window.addEventListener('resize', () => home(false));

  /* ===== PESTAÑA DESCRIPTIVA ===== */
  const panel = document.getElementById('panel'), pTag = document.getElementById('pTag'), pTitle = document.getElementById('pTitle');
  const pText = document.getElementById('pText'), pMedia = document.getElementById('pMedia');

  function openPanel(id) {
    const c = CONTENT[id]; if (!c) return;
    panel.style.setProperty('--pc', c.col || A);
    pTag.textContent = c.tag || ''; pTitle.textContent = c.title;
    pText.innerHTML = (c.text || '') + (c.extra ? `${c.text ? '<br>' : ''}<b>${c.extra}</b>` : '');
    pMedia.innerHTML = '';
    if (c.image) { const i = new Image(); i.src = c.image; i.alt = c.title; pMedia.append(i); }
    if (c.video) { const v = document.createElement('video'); v.src = c.video; v.controls = true; pMedia.append(v); }
    if (c.sections) c.sections.forEach(t => pMedia.insertAdjacentHTML('beforeend', `<h3>${t}</h3><p class="ph">Escribí acá tu contenido.</p>`));
    panel.classList.add('open');
  }
  function closePanel() {
    panel.classList.remove('open');
    pMedia.querySelectorAll('audio').forEach(a => a.pause());
    document.querySelectorAll('.pulled').forEach(e => e.classList.remove('pulled'));
  }
  function pick(it) {
    closePanel();
    const id = it.dataset.id;
    if (ACT[id]) ACT[id](it); else it.classList.add('pulled');
    openPanel(id);
  }
  document.getElementById('panelClose').addEventListener('click', closePanel);

  vp.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  vp.addEventListener('click', e => {
    const it = e.target.closest('.item');
    if (it) {
      if (it.dataset.id === 'camara') camTap(it);            // clic simple = pestaña · doble clic = fototeca
      else if (it.dataset.id === 'auriculares') phTap(it);   // clic simple = pestaña · doble clic = estudio de sonido
      else pick(it);
    } else if (!e.target.closest('.cd-slot, .ext')) closePanel();
  });

  /* =========================================================
     FOTOTECA
     ========================================================= */
  let camLast = 0;
  function camTap(it) {
    const now = performance.now();
    if (now - camLast < 420) { camLast = 0; openFoto(it); } else { camLast = now; pick(it); }
  }
  // Auriculares: clic simple = su pestaña ("Estudio") · dos clics seguidos = estudio de sonido (si la parte 2 está cargada)
  let phLast = 0;
  function phTap(it) {
    const now = performance.now();
    if (window.ARCHIVO_STUDIO && now - phLast < 420) { phLast = 0; openStudio(it); } else { phLast = now; pick(it); }
  }
  function openStudio(from) {
    if (fotoOpen || bookOpen || cdOpen || noteOpen || tapeOpen || STATE.studioOpen || !window.ARCHIVO_STUDIO) return;
    closePanel();
    window.ARCHIVO_STUDIO.open(from);
  }

  const foto = document.getElementById('foto'), scene = foto.querySelector('.scene'), rail = document.getElementById('rail');
  const fCap = document.getElementById('fCap'), fCount = document.getElementById('fCount'), fHint = document.getElementById('fHint');
  const fBack = document.getElementById('fBack'), fPrev = document.getElementById('fPrev'), fNext = document.getElementById('fNext');
  const zoomBox = document.getElementById('zoom');

  const P = 1500, ZS = 420, N = FOTOS.length;
  const two = n => String(n).padStart(2, '0');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PHC = [[M, W], [C, K], [A, W], [K, W], [G, K]];

  let U = 250, OX = 0, OY = 0, FW = innerWidth, FH = innerHeight;
  let cur = 0, target = 0, dim = 1, sel = -1, busy = false, raf = 0, stopT = 0, snapT = 0, dragged = false, shown = -1, drag = null;

  const PH = FOTOS.map((f, i) => {
    const el = document.createElement('div');
    el.className = 'fp'; el.dataset.i = i; el.tabIndex = 0; el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Foto ' + two(i + 1) + (f.nombre ? ': ' + f.nombre : ''));
    el.innerHTML = '<div class="fr"><div class="img"></div><span class="no">' + two(i + 1) + '</span></div>';
    const box = el.querySelector('.img');
    const [bg, fg] = PHC[i % PHC.length], acc = PHC[(i + 1) % PHC.length][0];
    const placeholder = () => {
      box.innerHTML = `<span class="pl">FOTO ${two(i + 1)}</span>`;
      box.style.cssText = `background:radial-gradient(circle at 72% 34%,${acc} 0 20%,transparent 20.5%),${bg};color:${fg}`;
    };
    if (f.src) {
      const im = new Image(); im.alt = f.alt || f.nombre || ''; im.draggable = false; im.onerror = placeholder; im.src = f.src; box.append(im);
    } else placeholder();
    const p = { el, f, w: 0, h: 0, hov: 0, hovT: 0, lock: false };
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && sel < 0) p.hovT = 1; });
    el.addEventListener('pointerleave', () => { p.hovT = 0; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    rail.append(el);
    return p;
  });

  function layout() {
    FW = innerWidth; FH = innerHeight;
    U = Math.max(110, Math.min(300, Math.min(FW * .24, FH * .3)));
    OX = -FW * .2; OY = FH * .1;
    PH.forEach(p => {
      const r = p.f.ratio || 4 / 3;
      p.h = U * .78; p.w = p.h * r;
      if (p.w > U * 1.35) { p.w = U * 1.35; p.h = p.w / r; }
      const st = p.el.style;
      st.width = p.w + 'px'; st.height = p.h + 'px'; st.marginLeft = (-p.w / 2) + 'px'; st.marginTop = (-p.h / 2) + 'px';
    });
  }

  const rp = (t, p) => {
    const z = Math.min(-t * .9 * U, 1.4 * U) + p.hov * 60;
    return `translate3d(${t * U + OX}px,${-t * .55 * U + OY}px,${z}px) rotateY(${30 - p.hov * 18}deg) rotateZ(-5deg) scale(1)`;
  };
  const selPose = p => {
    const f = P / (P - ZS), S = Math.min(FW * .8 / p.w, FH * .6 / p.h);
    return `translate3d(0px,${-FH * .045 / f}px,${ZS}px) rotateY(0deg) rotateZ(0deg) scale(${S / f})`;
  };
  const opac = t => limit(t < 0 ? 1 + t * 1.15 : 1 - Math.max(0, t - 3.2) * .3, t < 0 ? 0 : .12, 1);

  function frame() {
    cur += (target - cur) * .12; if (Math.abs(target - cur) < .0008) cur = target;
    dim += ((sel >= 0 ? .18 : 1) - dim) * .12;
    PH.forEach((p, i) => {
      p.hov += (p.hovT - p.hov) * .16;
      if (p.lock) return;
      const t = i - cur, o = opac(t) * dim, st = p.el.style;
      st.transform = rp(t, p); st.opacity = o.toFixed(3);
      st.visibility = o > .02 ? 'visible' : 'hidden';
      st.pointerEvents = (o > .3 && sel < 0) ? 'auto' : 'none';
    });
    const k = limit(Math.round(cur) + 1, 1, N);
    if (k !== shown) { shown = k; fCount.textContent = two(k) + ' / ' + two(N); }
    raf = requestAnimationFrame(frame);
  }

  function showCap(i) {
    const f = PH[i].f, rows = [['Proyecto', f.proyecto], ['Fecha', f.fecha]].filter(r => r[1]);
    fCap.innerHTML = `<small>FOTO ${two(i + 1)} / ${two(N)}</small>` + (f.nombre ? `<h3>${esc(f.nombre)}</h3>` : '') +
      (rows.length ? `<p>${rows.map(([k, v]) => `<span><u>${k}</u>${esc(v)}</span>`).join('')}</p>` : '');
    fCap.classList.add('on');
  }
  const setHint = () => { fHint.textContent = sel >= 0 ? 'CLIC PARA VOLVER A LA COLECCIÓN' : 'ARRASTRÁ O USÁ LA RUEDA / CLIC EN UNA FOTO PARA ACERCARLA'; };

  function select(i) {
    if (sel >= 0 || busy) return;
    const p = PH[i], st = p.el.style;
    sel = i; busy = true; p.lock = true; p.hovT = 0;
    st.transition = 'transform 1.1s cubic-bezier(.22,.8,.2,1),opacity .3s';
    st.visibility = 'visible'; st.pointerEvents = 'auto'; st.opacity = 1; st.transform = selPose(p);
    foto.classList.add('sel'); setHint();
    setTimeout(() => { if (sel === i) showCap(i); busy = false; }, 750);
  }
  function deselect() {
    if (sel < 0 || busy) return;
    const i = sel, p = PH[i], st = p.el.style, t = i - cur;
    sel = -1; busy = true; fCap.classList.remove('on');
    st.transition = 'transform 1.05s cubic-bezier(.5,0,.2,1),opacity 1.05s';
    st.opacity = opac(t).toFixed(3); st.transform = rp(t, p);
    foto.classList.remove('sel'); setHint();
    setTimeout(() => { st.transition = ''; p.lock = false; busy = false; }, 1080);
  }

  const go = d => { target = limit(Math.round(target) + d, 0, N - 1); };
  scene.addEventListener('wheel', e => {
    e.preventDefault();
    if (sel >= 0) return;
    const d = (e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY) + e.deltaX;
    target = limit(target + d * .0022, 0, N - 1);
    clearTimeout(snapT); snapT = setTimeout(() => { target = Math.round(target); }, 180);
  }, { passive: false });

  scene.addEventListener('pointerdown', e => {
    dragged = false;
    if (sel >= 0 || e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, m: false };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.m && Math.hypot(dx, dy) < 6) return;
    if (!drag.m) { drag.m = true; dragged = true; scene.classList.add('grab'); }
    target = limit(target + ((-dx + dy) / 2) / (U * .55), 0, N - 1);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = () => { if (drag && drag.m) target = Math.round(target); drag = null; scene.classList.remove('grab'); };
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);

  scene.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const ph = e.target.closest('.fp');
    if (!ph) { deselect(); return; }
    const i = +ph.dataset.i;
    if (sel === i) deselect(); else if (sel < 0) select(i); else deselect();
  });
  fPrev.addEventListener('click', () => { if (sel < 0) go(-1); });
  fNext.addEventListener('click', () => { if (sel < 0) go(1); });
  fBack.addEventListener('click', () => closeFoto());
  window.addEventListener('keydown', e => {
    if (!fotoOpen) return;
    if (e.key === 'Escape') { if (sel >= 0) deselect(); else closeFoto(); }
    else if (sel < 0 && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) go(1);
    else if (sel < 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) go(-1);
  });
  window.addEventListener('resize', () => {
    if (!fotoOpen) return;
    layout();
    if (sel >= 0) { const p = PH[sel]; p.el.style.transition = 'none'; p.el.style.transform = selPose(p); }
  });

  function openFoto(from) {
    if (fotoOpen || bookOpen || cdOpen || noteOpen || tapeOpen || STATE.studioOpen || !N) return;
    fotoOpen = true; closePanel();
    const r = from.getBoundingClientRect();
    foto.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); foto.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    layout(); cur = target - 1.8; dim = 1; setHint();
    foto.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void foto.offsetWidth; foto.classList.add('on');
    clearTimeout(stopT); cancelAnimationFrame(raf); frame();
    setTimeout(() => { if (fotoOpen) fBack.focus({ preventScroll: true }); }, 450);
  }
  function closeFoto() {
    if (!fotoOpen) return;
    if (sel >= 0) {
      const p = PH[sel]; p.lock = false; p.el.style.transition = ''; sel = -1; busy = false;
      foto.classList.remove('sel'); fCap.classList.remove('on');
    }
    PH.forEach(p => { p.hovT = 0; });
    fotoOpen = false; foto.classList.remove('on'); foto.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && foto.contains(document.activeElement)) document.activeElement.blur();
    clearTimeout(stopT); stopT = setTimeout(() => cancelAnimationFrame(raf), 1000);
  }

  /* =========================================================
     LIBROS 3D (fábrica compartida por el álbum y los booklets de los CDs)
     Un libro: contratapa-base, una TAPA articulada (hoja 0) y las hojas de páginas (1…NL), todas girando
     sobre el lomo. BP[i] = avance de la hoja i (0 = derecha, 1 = izquierda); un resorte amortiguado la mueve.
       j = 0 → CERRADO · j = 1…NL → abierto · j = NL+1 → el siguiente clic CIERRA el libro
     ========================================================= */
  const SEG = 6;
  const bu = n => `calc(var(--u) * ${n})`;
  const bdiv = cls => { const d = document.createElement('div'); d.className = cls; return d; };

  function bItem(it) {
    const el = document.createElement('div'), st = el.style, col = BC[it.c || 'k'] || BC.k;
    el.className = 'bit b' + it.t; st.left = bu(it.x); st.top = bu(it.y);
    if (it.w != null) st.width = bu(it.w);
    if (it.rot) st.transform = `rotate(${it.rot}deg)`;
    if (it.t === 'foto') {
      if (it.frame) el.classList.add('bfrm');
      if (it.cut) el.classList.add('bcut');
      const pic = document.createElement('div');
      let acc = BC[['c', 'm', 'a', 'k'][Math.round(it.x + it.y) % 4]][0]; if (acc === col[0]) acc = W;
      pic.className = 'bpic'; pic.style.aspectRatio = String(it.r || 4 / 3);
      pic.style.background = `radial-gradient(circle at 68% 34%,${acc} 0 17%,transparent 17.5%),${col[0]}`;
      pic.style.color = col[1]; pic.innerHTML = it.label ? `<span class="lbl">${esc(it.label)}</span>` : '<span>FOTO</span>';   // espacio reservado (con el nombre de la obra si lo tiene)
      if (it.src) {
        const im = new Image(); im.alt = it.alt || ''; im.draggable = false; im.setAttribute('onerror', 'this.remove()'); im.src = it.src; pic.append(im);
      }
      el.append(pic);
    } else if (it.t === 'tape') {
      st.height = bu(it.h || 5.5); st.background = TAPEC[it.c || 'w'];
    } else if (it.t === 'sticker') {
      el.classList.add('s-' + (it.k || 'pill')); st.background = col[0]; st.color = col[1]; el.textContent = it.text;
    } else if (it.t === 'note' || it.t === 'title' || it.t === 'txt') {
      st.color = col[0]; st.fontSize = bu(it.size || 3.4); el.textContent = it.text;
    } else if (it.t === 'doodle') {
      const [vb, d] = DOO[it.k || 'arrow'], vw = +vb.split(' ')[2];
      el.innerHTML = `<svg viewBox="${vb}" fill="none" stroke="${col[0]}" stroke-width="${((vw / it.w) * .6).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    } else if (it.t === 'para') {                 // párrafos (bloc de notas): interlineado = renglón
      st.fontSize = bu(it.size || 3.4);
      if (it.ln != null) st.top = `calc(var(--rt) + var(--rl) * ${it.ln})`;   // se apoya en el renglón n.º ln
      if (it.lh) st.setProperty('--rl', bu(it.lh));                       // interlineado propio (booklets)
      if (it.cls) el.classList.add(it.cls);
      el.innerHTML = (it.title ? `<h2 class="bntitle" style="font-size:${(it.tsize / (it.size || 3.4)).toFixed(3)}em">${esc(it.title)}</h2>` : '') +
        it.text.map(t => `<p>${esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>')}</p>`).join('');
    } else if (it.t === 'tags') {                 // etiquetas pequeñas (disciplinas)
      el.innerHTML = (it.list || []).map(t => `<span style="background:${col[0]};color:${col[1]}">${esc(t)}</span>`).join('');
    } else if (it.t === 'html') {
      if (it.cls) el.classList.add(it.cls);
      el.innerHTML = it.html;
    } else if (it.t === 'shape') {
      const k = it.k || 'rect'; st.background = col[0]; if (it.op) st.opacity = it.op;
      if (k === 'circle') { st.height = bu(it.w); st.borderRadius = '50%'; }
      else if (k === 'ring') { st.height = bu(it.w); st.borderRadius = '50%'; st.background = 'none'; st.border = `${bu(1.2)} solid ${col[0]}`; }
      else if (k === 'half') { st.height = bu(it.w / 2); st.borderRadius = `${bu(it.w)} ${bu(it.w)} 0 0`; }
      else if (k === 'tri') { st.height = bu(it.w * .87); st.clipPath = 'polygon(50% 0,100% 100%,0 100%)'; }
      else st.height = bu(it.h || it.w);
    }
    return el;
  }

  function bPage(def, num, right) {
    const pg = document.createElement('div');
    pg.className = 'bpg ' + (right ? 'R' : 'L');
    if (def.bg) pg.style.background = BC[def.bg][0];
    if (def.cls) pg.classList.add(def.cls);
    if (def.head) pg.insertAdjacentHTML('beforeend', `<div class="nph"><span>${def.head[0]}</span><span>${def.head[1]}</span></div>`);
    (def.items || []).forEach(it => pg.append(bItem(it)));
    if (def.tp != null) pg.insertAdjacentHTML('beforeend', `<div class="bhd"><b>TP ${two(def.tp + 1)} · ${esc(TPS[def.tp])}</b><span>${esc(SECS[def.sec])}</span></div>`);
    if (def.hd) pg.insertAdjacentHTML('beforeend', `<div class="bhd"><b>${esc(def.hd[0])}</b><span>${esc(def.hd[1])}</span></div>`);
    const no = def.no != null ? def.no : (num >= 2 ? two(num) : '');            // número de página (def.no lo reemplaza)
    if (no) pg.insertAdjacentHTML('beforeend', `<div class="bfo">${no}</div>`);
    return pg;
  }
  function bFace(base, i, back) {
    const f = document.createElement('div'), pg = base.cloneNode(true);
    f.className = 'bfc' + (back ? ' bf' : '');
    pg.style.left = back ? `calc(var(--sw) * ${-(SEG - 1 - i)} + 2px)` : `calc(var(--sw) * ${-i})`;   // 2px = solape entre tiras (ver .bfc)
    f.append(pg); return f;
  }

  let AB = null;                 // libro activo (el que responde al teclado)
  let curCD = 1, CDPW = 200, zmT = 0, AUD = null;

  /* FÁBRICA DE LIBROS
     o.root / o.sec · o.pages (cantidad par) · o.insideDef / o.endDef · o.coverCss / coverHtml / coverCls · o.backCss
     o.ar (alto/ancho) · o.mg (margen) · o.pw() · o.zoom · o.chn / o.chap · o.ind / hint / prev / next
     o.label(j) (texto del indicador) · o.noun (texto de las indicaciones) · o.spring (velocidad de las hojas) · o.spiral (espiral en el lomo) */
  function makeBook(o) {
    const root = o.root, sec = o.sec, NPG = o.pages.length, NP = NPG / 2, S = NP + 1;
    const BT = Array(S).fill(0), BP = Array(S).fill(0), BV = Array(S).fill(0);
    let PW = 400, PHt = 400, LT = 5, TOT = 30, MG = 10;
    let braf = 0, blast = 0, peek = null, on = false, closing = false, pmoved = false, edgeRaf = 0, tm = [];
    const J = () => BT.reduce((a, b) => a + b, 0);

    // --- estructura 3D ---
    const wrap = bdiv('bf');
    const brd = bdiv('brd'), bsL = bdiv('bbs l'), bsR = bdiv('bbs r'), eL = bdiv('bedge l'), eR = bdiv('bedge r');
    brd.style.background = o.backCss;
    bsR.append(bPage(o.endDef, 0, true));
    const bcv = bdiv('bcv'), ff = bdiv('bfc cf'), fb = bdiv('bfc cf bf'), cdv = bdiv('bcd' + (o.coverCls ? ' ' + o.coverCls : ''));
    cdv.style.background = o.coverCss; cdv.innerHTML = o.coverHtml; ff.append(cdv);
    const gl = bPage(o.insideDef, 0, false); gl.style.left = 'var(--m)'; gl.style.top = 'var(--m)'; fb.append(gl);
    bcv.append(ff, fb);
    wrap.append(brd, bsL, bsR, eL, eR, bcv);
    if (o.spiral) wrap.append(bdiv('nspir'));
    const LV = [bcv];
    for (let k = 1; k <= NP; k++) {
      const fr = bPage(o.pages[2 * k - 2], 2 * k - 1, true), rv = bPage(o.pages[2 * k - 1], 2 * k, false);
      let parent = wrap;
      for (let i = 0; i < SEG; i++) {
        const sg = bdiv('bsg' + (i ? '' : ' blf'));
        sg.append(bFace(fr, i, false), bFace(rv, i, true));
        parent.append(sg); parent = sg;
        if (!i) LV.push(sg);
      }
    }
    root.append(wrap);

    // --- bordes laterales (zonas fijas en pantalla) ---
    const mk = (cls, label) => { const d = bdiv('bside ' + cls); d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', label); d.style.display = 'none'; sec.append(d); return d; };
    const uL = mk('l', 'Página anterior'), uR = mk('r', 'Página siguiente');

    // --- indicador ---
    o.ind.innerHTML = (o.chn ? `<div class="bchap">${o.chn.map(n => `<span>${n}</span>`).join('')}</div>` : '') + '<div class="bcnt"></div>';
    const cnt = o.ind.querySelector('.bcnt');

    function update() {
      const j = J();
      root.classList.toggle('shut', j === 0);
      if (o.chn) o.ind.querySelectorAll('.bchap span').forEach((c, i) => c.classList.toggle('on', j > 0 && o.chap(j - 1).includes(i)));
      cnt.textContent = j === 0 ? 'CERRADO' : o.label ? o.label(j) : [2 * (j - 1), 2 * (j - 1) + 1].filter(n => n >= 1 && n <= NPG).map(two).join(' — ') + ' / ' + two(NPG);
      const nn = o.noun || 'EL LIBRO';
      o.hint.textContent = j === 0 ? `HAZ CLIC EN ${nn} PARA ABRIRLO` : j === S ? `HAZ CLIC EN EL BORDE DERECHO PARA CERRAR ${nn}` : 'HAZ CLIC EN LOS BORDES PARA PASAR LAS PÁGINAS';
      uL.style.display = uR.style.display = on && j > 0 ? '' : 'none';
      o.prev.disabled = j === 0;
    }

    // --- dibujo: cada hoja gira sobre el lomo, se curva y se sombrea según su avance ---
    function edge(el, h, tp) {
      el.style.display = h > .4 ? 'block' : 'none'; el.style.height = h + 'px'; el.style.setProperty('--tp', tp + 'px');
      el.style.transform = `translateZ(${-TOT + h}px) rotateX(-90deg)`;
    }
    function render() {
      let sum = 0;
      LV.forEach((el, k) => {
        const p = BP[k]; sum += p;
        const zr = -TOT + LT * (S - k), zl = -TOT + LT * (k + 1), z = zr + (zl - zr) * p;
        el.style.transform = `translateZ(${z}px) rotateY(${-180 * p}deg)`;
        if (k) el.style.setProperty('--c', (-5 * Math.sin(2 * Math.PI * p)).toFixed(2));
        el.style.setProperty('--sh', (.22 * Math.sin(Math.PI * p)).toFixed(3));
      });
      const tl = LT * sum, tr = TOT - tl;
      edge(eL, tl, 0); edge(eR, tr, (1 - BP[0]) * LT);
      // Cerrado: el libro se centra; al abrirse, el lomo pasa al centro
      const c = (PW + MG) / 2;
      wrap.style.transform = `translateX(${(-c * (1 - BP[0])).toFixed(1)}px)`;
    }

    // --- movimiento: resorte críticamente amortiguado ---
    const goal = k => BT[k] + (peek && peek.k === k ? (BT[k] ? -.045 : .045) : 0);
    function tick(t) {
      const dt = Math.min(.033, (t - blast) / 1000 || .016); blast = t; let active = false;
      BP.forEach((_, k) => {
        const g = goal(k), d = g - BP[k];
        if (Math.abs(d) < .0004 && Math.abs(BV[k]) < .003) { BP[k] = g; BV[k] = 0; return; }
        const w = o.spring || 10; BV[k] += (w * w * d - 2 * w * BV[k]) * dt; BP[k] += BV[k] * dt;
        if (BP[k] < 0 || BP[k] > 1) { BP[k] = limit(BP[k], 0, 1); BV[k] = 0; }
        active = true;
      });
      render();
      braf = active ? requestAnimationFrame(tick) : 0;
    }
    const kick = () => { if (!braf) { blast = performance.now(); braf = requestAnimationFrame(tick); } };

    // Pasar de a una hoja. Con todas dadas vuelta, el siguiente paso CIERRA el libro.
    function flip(dir) {
      if (closing) return;
      const j = J();
      if (dir > 0 && j === S) { shut(); return; }
      const k = dir > 0 ? j : j - 1;
      if (k < 0 || k >= S) return;
      peek = null; BT[k] = dir > 0 ? 1 : 0; update(); kick();
    }
    // Cierre: las hojas vuelven una tras otra (desde la última) y se juntan hasta la tapa
    function shut() {
      closing = true; peek = null;
      for (let k = S - 1, d = 0; k >= 0; k--, d++) tm.push(setTimeout(() => { BT[k] = 0; update(); kick(); }, d * 110));
      tm.push(setTimeout(() => { closing = false; update(); }, S * 110 + 450));
    }

    // --- zoom y desplazamiento (solo el álbum) ---
    const BMIN = .8, BMAX = 3.5; let BS = 1, BX = 0, BY = 0, bpan = null, bpd = 0; const bptrs = new Map();
    const bapply = () => {
      root.style.setProperty('--bs', BS.toFixed(4)); root.style.setProperty('--tx', BX.toFixed(1) + 'px'); root.style.setProperty('--ty', BY.toFixed(1) + 'px');
      sec.classList.toggle('zd', BS > 1.02);
    };
    const bclamp = () => {
      const lx = BS <= 1.001 ? 0 : Math.max(0, PW * BS - innerWidth * .42), ly = BS <= 1.001 ? 0 : Math.max(0, PHt * .45 * BS - innerHeight * .3);
      BX = limit(BX, -lx, lx); BY = limit(BY, -ly, ly);
    };
    function bzoom(f, px, py) {
      const ox = parseFloat(root.style.left) || innerWidth / 2, oy = parseFloat(root.style.top) || innerHeight * .48;   // centro del libro
      const ns = limit(BS * f, BMIN, BMAX), k = ns / BS, x = px - ox, y = py - oy;
      BX = x - (x - BX) * k; BY = y - (y - BY) * k; BS = ns; bclamp(); bapply();
    }
    const bdist = () => { const v = [...bptrs.values()]; return v.length > 1 ? Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) : 0; };
    if (o.zoom) {
      sec.addEventListener('wheel', e => {   // la rueda hace zoom (no cambia de página)
        e.preventDefault();
        const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
        bzoom(Math.exp(-d * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY);
      }, { passive: false });
      sec.addEventListener('pointerdown', e => {
        if (e.target.closest('button,.bnav,.cctl,.cgo')) return;
        bptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (bptrs.size === 1) { pmoved = false; bpan = { x: e.clientX, y: e.clientY, m: false }; } else bpan = null;
        bpd = bdist();
      });
      window.addEventListener('pointermove', e => {
        const p = bptrs.get(e.pointerId); if (!p) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
        if (bptrs.size === 1 && bpan) {
          if (!bpan.m) {
            if (Math.hypot(e.clientX - bpan.x, e.clientY - bpan.y) < 6) return;
            bpan.m = true; pmoved = true; if (BS > 1.02) sec.classList.add('pan');
            return;
          }
          if (BS > 1.02) { BX += dx; BY += dy; bclamp(); bapply(); }
        } else if (bptrs.size === 2) {
          pmoved = true; sec.classList.add('pan');
          const v = [...bptrs.values()], d = bdist();
          if (bpd) bzoom(d / bpd, (v[0].x + v[1].x) / 2, (v[0].y + v[1].y) / 2);
          bpd = d;
        }
      });
      const bup = e => {
        bptrs.delete(e.pointerId);
        if (bptrs.size < 2) bpd = 0;
        if (!bptrs.size) { sec.classList.remove('pan'); bpan = null; }
      };
      window.addEventListener('pointerup', bup); window.addEventListener('pointercancel', bup);
    }
    const resetZoom = () => { BS = 1; BX = BY = 0; bptrs.clear(); bpan = null; if (o.zoom) { sec.classList.remove('pan'); bapply(); } };

    // --- bordes: se colocan sobre el borde exterior de cada página (se miden en pantalla, siguen al libro) ---
    function setSide(el, l, t, w, h) {
      const key = [l, t, w, h].map(Math.round).join();
      if (el._k === key) return;
      el._k = key; el.style.left = l + 'px'; el.style.top = t + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px';
    }
    function edges() {
      if (J() === 0) return;
      const a = bsL.getBoundingClientRect(), b = bsR.getBoundingClientRect();
      const top = Math.max(0, Math.min(a.top, b.top)), bot = Math.min(innerHeight, Math.max(a.bottom, b.bottom));
      const w = limit((b.right - a.left) / 2 * .11, 40, 90), ex = 10;
      if (bot - top < 20) { uL.style.visibility = uR.style.visibility = 'hidden'; return; }
      uL.style.visibility = uR.style.visibility = '';
      setSide(uL, a.left - ex, top, w + ex, bot - top);
      setSide(uR, b.right - w, top, w + ex, bot - top);
    }
    const edgeLoop = () => { edges(); edgeRaf = on ? requestAnimationFrame(edgeLoop) : 0; };

    [[uL, -1], [uR, 1]].forEach(([el, dir]) => {
      el.addEventListener('click', () => { if (pmoved) { pmoved = false; return; } flip(dir); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(dir); } });
      el.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || closing) return;
        const j = J(), k = dir > 0 ? j : j - 1;
        if (k >= 0 && k < S) { peek = { k }; kick(); }
      });
      el.addEventListener('pointerleave', () => { peek = null; kick(); });
    });
    // Clic en el libro cerrado = abrirlo
    root.addEventListener('click', () => {
      if (pmoved) { pmoved = false; return; }
      if (J() !== 0 || closing) return;
      flip(1);
    });
    o.prev.addEventListener('click', () => flip(-1));
    o.next.addEventListener('click', () => flip(1));

    function layout() {
      PW = o.pw(); PHt = PW * o.ar; LT = Math.max(3, PW * .012); TOT = LT * S; MG = PW * o.mg;
      const st = root.style;
      st.setProperty('--pw', PW + 'px'); st.setProperty('--ph', PHt + 'px'); st.setProperty('--u', PW / 100 + 'px');
      st.setProperty('--sw', PW / SEG + 'px'); st.setProperty('--m', MG + 'px');
      st.setProperty('--rl', Math.max(8, Math.round(PW * .064)) + 'px'); st.setProperty('--rt', Math.round(PW * .2) + 'px');   // renglones del bloc en píxeles enteros (nítidos)
      brd.style.transform = `translateZ(${-TOT - 1}px)`;
      bsL.style.transform = bsR.style.transform = `translateZ(${-TOT}px)`;
      if (o.zoom) { bclamp(); bapply(); }
      render();
    }
    // Siempre se abre CERRADO
    function reset() {
      tm.forEach(clearTimeout); tm = []; closing = false; peek = null;
      BT.fill(0); BP.fill(0); BV.fill(0);
      resetZoom(); update(); render();
    }
    function setOn(v) { on = v; update(); cancelAnimationFrame(edgeRaf); if (v) edgeLoop(); }
    function key(e) {
      if (!o.zoom) return;
      const cx = parseFloat(root.style.left) || innerWidth / 2, cy = parseFloat(root.style.top) || innerHeight * .48;
      if (e.key === '+' || e.key === '=') bzoom(1.25, cx, cy);
      else if (e.key === '-') bzoom(1 / 1.25, cx, cy);
      else if (e.key === '0') { BS = 1; BX = BY = 0; bapply(); }
    }
    update(); render();
    return { layout, reset, setOn, flip, key, root };
  }

  /* =========================================================
     ÁLBUM DE REFERENCIAS (libro cerrado → abierto → cerrado)
     La tapa y la contratapa son las mismas que las del álbum de la estantería.
     ========================================================= */
  const book = document.getElementById('book'), bk = document.getElementById('bk');
  const bBack = document.getElementById('bBack');
  const ALB = makeBook({
    root: bk, sec: book, ar: 1.35, mg: .03, zoom: 1,
    pw: () => Math.min(innerWidth * .43, innerHeight * .46),
    pages: albumPages(), insideDef: GUARDA_L, endDef: GUARDA_R,
    coverCss: ALBUM_COVER, coverCls: 'al', coverHtml: '<em class="ae">Referencias</em>', backCss: ALBUM_BACK,
    // pliegos: 1 índice y portada · 2–6 los cinco referentes · 7 cierre
    chn: ['Portada', 'Anadol', 'Noelle', 'Björk', 'Brainwave', 'Akten'], chap: j => [[0], [1], [2], [3], [4], [5], []][j] || [],
    label: j => j === 1 ? 'PORTADA' : j >= 2 && j <= 6 ? `${two(2 * j - 3)} — ${two(2 * j - 2)} / 10` : 'FIN',
    ind: document.getElementById('bInd'), hint: document.getElementById('bHint'),
    prev: document.getElementById('bPrev'), next: document.getElementById('bNext')
  });

  function openBook(from) {
    if (bookOpen || fotoOpen || cdOpen || noteOpen || tapeOpen || STATE.studioOpen) return;
    bookOpen = true; closePanel();
    const r = from.getBoundingClientRect();
    book.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); book.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    book.classList.remove('zm', 'pan');
    ALB.reset(); ALB.layout(); ALB.setOn(true); AB = ALB;
    book.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void book.offsetWidth; book.classList.add('on');
    clearTimeout(zmT); zmT = setTimeout(() => { if (bookOpen) book.classList.add('zm'); }, 1350);
    setTimeout(() => { if (bookOpen) bBack.focus({ preventScroll: true }); }, 450);
  }
  function closeBook() {
    if (!bookOpen) return;
    clearTimeout(zmT); ALB.setOn(false); AB = null;
    book.classList.remove('zm', 'pan');
    bookOpen = false; book.classList.remove('on'); book.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && book.contains(document.activeElement)) document.activeElement.blur();
  }
  book.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeBook(); });

  /* =========================================================
     MÚSICA ORIGINAL DE LOS CDs (compuesta para este proyecto)
     Tres composiciones originales, sintetizadas nota por nota con JavaScript: sin archivos,
     sin bibliotecas y sin enlaces externos. Cada pista se "graba" una sola vez, en segundo plano
     (Web Worker), la primera vez que se necesita, y después suena en loop sin costura.
       TP1 · El Festín Peludo ...... 132 bpm · 4/4 · Fa mayor · xilofón, glockenspiel, piano de juguete, marimba
       TP2 · El Eco del Hielo ...... 72 bpm · 3/4 · Re lidio · caja de música, campanas de cristal, celesta
       TP3 · Galería de Emociones .. 90 bpm · 4/4 · Fa lidio → Sol menor · sintes cálidos, campanas FM, texturas
     ========================================================= */
  function MUSICA_SINTE() {
    const SR = 44100, NYQ = SR / 2.3, TAU = Math.PI * 2;
    const NB = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const midi = s => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(s); return 12 * (+m[3] + 1) + NB[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const ch = s => s.split(' ').map(midi);
    // 'A4 .5 C5 .5 r 1' → notas con tiempo (en pulsos) a partir de 'at'
    function line(str, at) {
      const out = [], tk = str.trim().split(/\s+/); let b = at;
      for (let i = 0; i < tk.length; i += 2) { const d = +tk[i + 1]; if (tk[i] !== 'r') out.push({ b, m: midi(tk[i]), d }); b += d; }
      return out;
    }
    function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

    /* ---------- mesa de mezcla: cada canal tiene volumen, paneo, envío a reverb y a eco ---------- */
    let S = null;
    const SCR = new Float32Array(SR * 16);
    function bus(vol, pan, rv, dly) { return { vol, pan: pan || 0, rv: rv || 0, dly: dly || 0 }; }
    function mix(B, t, n, pan) {            // suma el borrador SCR[0..n) al canal B, desde el segundo t
      const i0 = Math.round(t * SR), N = S.len; if (i0 >= N || n <= 0) { SCR.fill(0, 0, Math.max(0, n)); return; }
      const p = Math.max(-1, Math.min(1, B.pan + (pan || 0))), a = (p + 1) * Math.PI / 4;
      const gl = Math.cos(a) * Math.SQRT2 * B.vol, gr = Math.sin(a) * Math.SQRT2 * B.vol, rv = B.rv * B.vol, dl = B.dly * B.vol;
      const m = Math.min(n, N - i0), dL = S.dL, dR = S.dR;
      for (let i = 0; i < m; i++) { const x = SCR[i]; dL[i0 + i] += x * gl; dR[i0 + i] += x * gr; }
      if (rv) { const r = S.rM, k = rv * (gl + gr) / 2; for (let i = 0; i < m; i++) r[i0 + i] += SCR[i] * k; }
      if (dl) { const e = S.eM; for (let i = 0; i < m; i++) e[i0 + i] += SCR[i] * dl; }
      SCR.fill(0, 0, n);
    }
    // seno con ataque lineal y caída exponencial (oscilador por rotación: rápido y limpio)
    function sine(f, amp, tau, att, off) {
      if (f >= NYQ || amp === 0) return 0;
      const w = TAU * f / SR, cw = Math.cos(w), sw = Math.sin(w), A = Math.max(1, Math.round(att * SR));
      const n = Math.min(SCR.length - (off || 0), A + Math.ceil(tau * SR * 5)), dk = Math.exp(-1 / (tau * SR));
      let c = 1, s = 0, e = amp; const o = off || 0;
      for (let i = 0; i < n; i++) {
        const env = i < A ? amp * i / A : (e *= dk);
        SCR[o + i] += s * env; const nc = c * cw - s * sw; s = s * cw + c * sw; c = nc;
      }
      return o + n;
    }
    // filtro biquad (RBJ) sobre SCR, in situ
    function biquad(type, f, q, n, f2) {
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2;
      const set = fr => {
        const w = TAU * Math.min(fr, SR * .45) / SR, al = Math.sin(w) / (2 * q), cw = Math.cos(w), a0 = 1 + al;
        if (type === 'bandpass') { b0 = al / a0; b1 = 0; b2 = -al / a0; }
        else if (type === 'highpass') { b0 = (1 + cw) / 2 / a0; b1 = -(1 + cw) / a0; b2 = b0; }
        else { b0 = (1 - cw) / 2 / a0; b1 = (1 - cw) / a0; b2 = b0; }
        a1 = -2 * cw / a0; a2 = (1 - al) / a0;
      };
      set(f);
      for (let i = 0; i < n; i++) {
        if (f2 && (i & 63) === 0) set(f * Math.pow(f2 / f, i / n));
        const x = SCR[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y; SCR[i] = y;
      }
    }

    /* ---------- instrumentos ---------- */
    const XYLO = [[1, 1, .2], [3, .22, .05], [6.2, .05, .02]];
    const GLOCK = [[1, 1, .85], [2.76, .22, .22], [5.4, .08, .07]];
    const TOY = [[1, 1, .42, 0], [1, .5, .42, 9], [2, .3, .16], [4.2, .12, .05]];
    const MARIMBA = [[1, 1, .13], [4, .12, .03], [10, .03, .01]];
    const MBOX = [[1, 1, 1.3, -3], [1, .55, 1.3, 4], [3, .1, .45], [4.07, .07, .3], [8.9, .02, .08]];
    const GLASS = [[1, 1, 1.1, 0], [2.01, .26, .55, 3], [3.47, .07, .28]];
    const CELESTA = [[1, 1, 1.1], [2, .28, .45], [4, .07, .18]];
    const SPARK = [[1, 1, .9], [2.76, .3, .3], [5.4, .12, .12], [8.93, .04, .05]];

    // barra / campana: suma de parciales [relación, amplitud, caída, desafinación en cents]
    function bar(_, d, t, f, v, parts, a) {
      let n = 0;
      for (const p of parts) n = Math.max(n, sine(f * p[0] * (p[3] ? Math.pow(2, p[3] / 1200) : 1), v * p[1] * .3, p[2], a || .002));
      mix(d, t, n);
    }
    function noiseHit(_, d, t, type, freq, q, v, tau, a, pan) {
      const A = Math.max(1, Math.round((a || .001) * SR)), n = A + Math.ceil(tau * SR * 5), dk = Math.exp(-1 / (tau * SR)), R = S.R;
      let e = 1;
      for (let i = 0; i < n; i++) SCR[i] = (R() * 2 - 1) * (i < A ? i / A : (e *= dk));
      biquad(type, freq, q, n);
      for (let i = 0; i < n; i++) SCR[i] *= v * .3;
      mix(d, t, n, pan);
    }
    // cuerda pulsada / pluck: armónicos que se apagan antes cuanto más agudos (como un filtro que se cierra)
    function pluck(f, v, tau, cut, kind, damp) {
      let n = 0;
      for (let k = 1; k * f < Math.min(cut, NYQ); k++) {
        let a = 0;
        if (kind === 'tri') a = k % 2 ? 1 / (k * k) : 0;
        else if (kind === 'soft') a = k % 2 ? .8 / (k * k) + .16 / k : 0;
        else a = 1 / k;
        if (!a) continue;
        n = Math.max(n, sine(f * k, v * a * (k % 4 === 3 ? -1 : 1), tau / (1 + (k - 1) * damp), .004));
      }
      return n;
    }
    function xylo(_, d, t, m, v) { bar(0, d, t, hz(m), v, XYLO); noiseHit(0, d, t, 'bandpass', 3200, 1.2, v * .18, .006); }
    function pluckBass(_, d, t, m, v, len) { mix(d, t, pluck(hz(m), v * .3, len || .17, 1400, 'tri', 1.2)); }
    function softPluck(_, d, t, m, v, bright, tau, pan) { mix(d, t, pluck(hz(m), v * .3, tau || .3, bright || 2600, 'soft', .9), pan); }
    function sweep(f0, f1, ft, v, tau, att, sh) {   // seno con glissando exponencial
      const A = Math.max(1, Math.round(att * SR)), n = A + Math.ceil(tau * SR * 5), dk = Math.exp(-1 / (tau * SR));
      let ph = 0, e = 1;
      for (let i = 0; i < n; i++) {
        const tt = i / SR, f = f0 * Math.pow(f1 / f0, Math.min(tt, ft) / ft);
        ph += TAU * f / SR; const s = Math.sin(ph);
        SCR[i] += (sh ? (s > 0 ? 1 : -1) * Math.abs(s) ** .6 * .7 + s * .3 : s) * v * (i < A ? i / A : (e *= dk));
      }
      return n;
    }
    function softKick(_, d, t, v) { mix(d, t, sweep(150, 48, .13, v * .3, .11, .003)); }
    function wood(_, d, t, v, f) { const n = sweep((f || 1050) * 1.25, f || 1050, .01, v * .3, .028, .001, 1); mix(d, t, n); noiseHit(0, d, t, 'bandpass', (f || 1050) * 2.2, 4, v * .5, .012); }
    function shaker(_, d, t, v) { noiseHit(0, d, t, 'highpass', 7000, .7, v, .03, .008); }
    function boop(_, d, t, v, f0, f1) { mix(d, t, sweep(f0, f1, .09, v * .3, .07, .004)); }
    function drop(_, d, t, v, hi, pan) { mix(d, t, sweep(hi, hi * .38, .06, v * .3, .05, .002), pan); }
    function subBass(_, d, t, dur, m, v) {
      const n = Math.ceil((dur + .3) * SR), w = TAU * hz(m) / SR, a = .12 * SR, r0 = (dur - .1) * SR;
      for (let i = 0; i < n; i++) { const env = i < a ? i / a : i < r0 ? 1 : Math.max(0, 1 - (i - r0) / (.4 * SR)); SCR[i] = Math.sin(w * i) * env * v * .3; }
      mix(d, t, n);
    }
    // acorde sostenido (pad): 'ice' = senos brillantes desafinados · 'warm' = sierras suaves filtradas
    function pad(_, d, t, dur, notes, v, kind) {
      const a = Math.min(1.2, dur * .4), rel = (kind === 'warm' ? 1.6 : 1.3) / 3, A = a * SR, E = dur * SR, n = Math.ceil((dur + rel * 7) * SR);
      const g = v * .3 / notes.length, cut = kind === 'warm' ? 950 : 2600;
      const voices = kind === 'warm' ? [[-7, .32, 'saw'], [7, .32, 'saw'], [0, .6, 'tri']] : [[-6, .5, 's'], [6, .5, 's'], [1200, .08, 's']];
      const TL = 2048;
      for (const m of notes) for (const [det, amp, w] of voices) {
        // una onda de tabla por voz: armónicos ya filtrados, leída a la frecuencia de la nota
        const f0 = hz(m) * Math.pow(2, det / 1200), tab = new Float32Array(TL + 1);
        for (let k = 1; k * f0 < Math.min(cut * 2.2, NYQ); k++) {
          let h = w === 's' ? (k === 1 ? 1 : 0) : w === 'saw' ? 1 / k : (k % 2 ? 1 / (k * k) : 0);
          if (!h) continue;
          const fk = f0 * k; if (fk > cut) h *= (cut / fk) * (cut / fk);
          if (h < .006) continue;
          for (let i = 0; i < TL; i++) tab[i] += h * Math.sin(TAU * k * i / TL);
        }
        tab[TL] = tab[0];
        const inc = f0 / SR * TL, hg = amp * g; let ph = ((m * 7 + det) * .37 % 1 + 1) % 1 * TL;
        for (let i = 0; i < n; i++) { const j = ph | 0, fr = ph - j; SCR[i] += (tab[j] + (tab[j + 1] - tab[j]) * fr) * hg; ph += inc; if (ph >= TL) ph -= TL; }
      }
      const rk = Math.exp(-1 / (rel * SR)); let e = 1;
      for (let i = 0; i < n; i++) SCR[i] *= i < A ? i / A : i < E ? 1 : (e *= rk);
      mix(d, t, n);
    }
    function fmBell(_, d, t, m, v, ratio, tau, glide) {   // campana FM: el timbre se suaviza mientras suena
      const f = hz(m), r = ratio || 3.5, T_ = tau || 1.2, n = Math.ceil((T_ * 5 + .004) * SR), A = .004 * SR, dk = Math.exp(-1 / (T_ * SR));
      const kI = Math.exp(-1 / (.35 * SR)), kG = Math.exp(-1 / (.25 * SR)), wm = TAU * f * r / SR, cw = Math.cos(wm), sw = Math.sin(wm), g2 = glide ? Math.pow(2, glide / 1200) - 1 : 0;
      let pc = 0, mc = 1, ms = 0, e = 1, I = 2.1, G = 1;
      for (let i = 0; i < n; i++) {
        pc += TAU * f * (1 + g2 * G) / SR; G *= kG;
        SCR[i] = Math.sin(pc + (.1 + I) * ms) * v * .3 * (i < A ? i / A : (e *= dk)); I *= kI;
        const nc = mc * cw - ms * sw; ms = ms * cw + mc * sw; mc = nc;
      }
      mix(d, t, n);
    }
    function swell(_, d, t, dur, notes, v) {         // sonido "al revés": crece y se corta
      const n = Math.ceil((dur + .07) * SR), R = S.R, ph = notes.map(() => 0), inc = notes.map(m => hz(m) / SR);
      for (let i = 0; i < n; i++) {
        let x = (R() * 2 - 1) * .35;
        for (let j = 0; j < ph.length; j++) { ph[j] += inc[j]; if (ph[j] >= 1) ph[j] -= 1; x += ph[j] * 2 - 1; }
        SCR[i] = x;
      }
      biquad('bandpass', 500, .8, n, 3600);
      const E = dur * SR;
      for (let i = 0; i < n; i++) SCR[i] *= .3 * (i < E ? .0001 * Math.pow(v / .0001, i / E) : v * Math.max(0, 1 - (i - E) / (.06 * SR)));
      mix(d, t, n);
    }
    function air(_, d, len, v, cycles, freq) {        // aire de fondo, continuo durante toda la pista
      const n = Math.ceil((len + 1) * SR), R = S.R; let pos = 0;
      while (pos < n) {
        const m = Math.min(SCR.length, n - pos);
        for (let i = 0; i < m; i++) SCR[i] = R() * 2 - 1;
        biquad('bandpass', freq, .9, m);
        for (let i = 0; i < m; i++) { const tt = (pos + i) / SR; SCR[i] *= .3 * (v + v * .8 * Math.sin(TAU * cycles * tt / len)); }
        mix(d, pos / SR, m); pos += m;
      }
    }

      /* =====================================================
         TP1 · EL FESTÍN PELUDO — un minijuego en un restaurante de animalitos
         Forma: A (tema) · B (piano de juguete) · A' (tema + contramelodía) · C (la cocina) → vuelve a A
         ===================================================== */
      function tp1(S) {
        const spb = 60 / 132, T = b => b * spb, R = S.R;
        const mel = S.bus(.5, -.08, .2, .1), glk = S.bus(.2, .25, .3, .16), toy = S.bus(.42, .05, .22, .08);
        const bass = S.bus(.62, 0, .05), stab = S.bus(.24, -.3, .14), kit = S.bus(.5, .1, .08), shk = S.bus(.15, .35, .05), fx = S.bus(.22, -.2, .3, .2);
        const C = { F: ch('F3 A3 C4'), Dm: ch('D3 F3 A3'), Bb: ch('Bb2 D3 F3'), C: ch('C3 E3 G3'), C7: ch('C3 E3 G3 Bb3'), Gm: ch('G2 Bb2 D3'), Am: ch('A2 C3 E3') };
        const A = 'F Dm Bb C F Dm Gm C7'.split(' '), A2 = 'F Dm Bb C F Dm Gm F'.split(' ');
        const B = 'Bb C Am Dm Gm C F C7'.split(' '), Cc = 'Bb F Gm C Bb F Gm C'.split(' ');
        const prog = [...A, ...B, ...A2, ...Cc];
        const mA = 'A4 .5 C5 .5 F5 1 E5 .5 F5 .5 C5 1  D5 .5 F5 .5 A5 1 G5 .5 F5 .5 D5 1  Bb4 .5 D5 .5 F5 .5 D5 .5 G5 1 F5 .5 D5 .5  E5 .5 G5 .5 C6 1 Bb5 .5 A5 .5 G5 1 ' +
                   'A5 .5 G5 .5 F5 .5 C5 .5 A4 .5 C5 .5 F5 1  F5 .5 E5 .5 D5 .5 A4 .5 D5 .5 F5 .5 A5 1  Bb5 .5 A5 .5 G5 .5 D5 .5 G5 1 Bb5 1';
        const endA = ' G5 1 E5 .5 G5 .5 C6 1 r 1', endA2 = ' A5 1 F5 .5 C5 .5 F5 1 r 1';
        const mB = 'D5 1 F5 .5 D5 .5 C5 1 Bb4 1  C5 .5 D5 .5 E5 .5 G5 .5 E5 2  C5 1 E5 .5 C5 .5 A4 1 E5 1  F5 .5 E5 .5 D5 .5 E5 .5 F5 1 A5 1 ' +
                   'Bb5 1 A5 .5 G5 .5 F5 1 D5 1  E5 .5 F5 .5 G5 1 C5 1 E5 1  F5 .5 A5 .5 C6 1 A5 .5 F5 .5 C5 1  Bb5 .5 A5 .5 G5 .5 F5 .5 E5 .5 D5 .5 C5 1';
        const mC = 'r 1 D6 .5 C6 .5 Bb5 1 r 1  r 1 C6 .5 A5 .5 F5 1 r 1  r .5 G5 .5 A5 .5 Bb5 .5 D6 1 Bb5 1  C6 .5 Bb5 .5 A5 .5 G5 .5 E5 2 ' +
                   'r 1 D6 .5 C6 .5 Bb5 1 F5 1  A5 .5 C6 .5 A5 .5 F5 .5 C5 2  Bb5 .5 A5 .5 G5 .5 F5 .5 E5 .5 F5 .5 G5 1  E5 .5 G5 .5 C6 1 r 2';
        const vel = (n, i) => .62 + (n.b % 1 === 0 ? .12 : 0) + ((i * 7) % 5) * .02;
        line(mA + endA, 0).forEach((n, i) => xylo(S, mel, T(n.b), n.m, vel(n, i)));
        line(mB, 32).forEach((n, i) => bar(S, toy, T(n.b), hz(n.m), vel(n, i) * .9, TOY));
        line(mA + endA2, 64).forEach((n, i) => { xylo(S, mel, T(n.b), n.m, vel(n, i)); bar(S, glk, T(n.b), hz(n.m + 12), .5, GLOCK); });
        line(mC, 96).forEach((n, i) => { bar(S, glk, T(n.b), hz(n.m), .75, GLOCK); xylo(S, mel, T(n.b), n.m, vel(n, i) * .55); });
        // B: el xilofón responde con ecos cortitos en los silencios
        line('r 3 F5 .5 G5 .5  r 3 G5 .5 C6 .5  r 3 A5 .5 G5 .5  r 4  r 3 D6 .5 C6 .5  r 3 E5 .5 G5 .5  r 4  r 4', 32).forEach(n => xylo(S, mel, T(n.b), n.m, .42));
        // A': contramelodía de marimba (terceras de cada acorde)
        for (let k = 0; k < 8; k++) { const c = C[prog[16 + k]]; [0, 2].forEach(bt => bar(S, stab, T(64 + k * 4 + bt), hz(c[1] + 12), .9, MARIMBA)); }
        prog.forEach((nm, k) => {
          const c = C[nm], b0 = k * 4, sec = k >> 3, root = c[0], fifth = c[0] + 7;
          // bajo saltarín (um-pa)
          if (sec === 1) { pluckBass(S, bass, T(b0), root, .85, .3); pluckBass(S, bass, T(b0 + 2.5), fifth, .55); if (k % 2) pluckBass(S, bass, T(b0 + 3.5), root + 12, .5); }
          else if (sec === 3) { [0, 1.5, 2, 3].forEach((bt, i) => pluckBass(S, bass, T(b0 + bt), i % 2 ? root + 12 : root, i ? .55 : .85)); }
          else { [[0, root, .85], [1, fifth, .55], [2, root, .75], [3, fifth, .55]].forEach(([bt, m, v]) => pluckBass(S, bass, T(b0 + bt), m, v)); pluckBass(S, bass, T(b0 + 3.5), root + 12, .38); }
          // acordes cortitos en los contratiempos
          if (sec !== 3) [1, 3].forEach(bt => c.forEach(m => bar(S, stab, T(b0 + bt), hz(m + 12), .5, MARIMBA)));
          else [.5, 2.5].forEach(bt => c.forEach(m => bar(S, stab, T(b0 + bt), hz(m + 12), .45, MARIMBA)));
          // percusión
          for (let e = 0; e < 8; e++) shaker(S, shk, T(b0 + e / 2), e % 2 ? .55 : .3);
          if (sec === 0 || sec === 2) { softKick(S, kit, T(b0), .9); softKick(S, kit, T(b0 + 2), .75); wood(S, kit, T(b0 + 1), .4); wood(S, kit, T(b0 + 3), .4, 1250); if (sec === 2 && k % 2) softKick(S, kit, T(b0 + 3.5), .5); }
          if (sec === 1) { softKick(S, kit, T(b0), .8); softKick(S, kit, T(b0 + 1.5), .5); wood(S, kit, T(b0 + 3), .35, 1250); }
          if (sec === 3) {                                              // "la cocina": cuchillito sobre la tabla
            softKick(S, kit, T(b0), .7);
            [2, 2.5, 3].forEach(bt => wood(S, kit, T(b0 + bt), .32, 1500));
            if (k === 31) { for (let s = 0; s < 8; s++) wood(S, kit, T(b0 + 2 + s * .25), .18 + s * .04, 1300 + s * 60); softKick(S, kit, T(b0 + 3.5), .6); }
            if (k % 4 === 0) bar(S, fx, T(b0), 2350, .35, SPARK);      // campanita de la cocina
          }
        });
        // burbujitas (una olla hirviendo, un animalito que salta)
        [15, 31, 99, 107, 115, 123].forEach(b => { boop(S, fx, T(b), .5, 420, 980); boop(S, fx, T(b + .25), .35, 560, 1300); });
        for (let k = 0; k < 6; k++) { const b = 96 + 4 * k + 1.5 + (R() > .5 ? .5 : 0); boop(S, fx, T(b), .22, 700 + R() * 300, 1500 + R() * 400); }
        return 128 * spb;
      }

      /* =====================================================
         TP2 · EL ECO DEL HIELO — una cajita de música congelada
         Forma: intro (arpegio) · A (melodía) · B (melodía alta + celesta) · coda → vuelve a la intro
         ===================================================== */
      function tp2(S) {
        const spb = 60 / 72, T = b => b * spb, R = S.R;
        const box = S.bus(.44, -.1, .45, .22), arp = S.bus(.24, .22, .5, .18), cel = S.bus(.26, -.25, .5, .1);
        const pd = S.bus(.32, 0, .55), low = S.bus(.42, 0, .15), gl = S.bus(.12, .4, .7, .55), wind = S.bus(.5, -.15, .4);
        const PR = [
          ['D3', 'D4 F#4 A4 C#5'], ['D3', 'D4 E4 G#4 B4'], ['B2', 'B3 D4 F#4 A4'], ['G2', 'G3 B3 D4 F#4'],
          ['E3', 'E4 G4 B4 D5'], ['F#2', 'F#3 A3 C#4 E4'], ['G2', 'G3 B3 C#4 F#4'], ['A2', 'A3 B3 D4 E4']
        ].map(([b, c]) => ({ b: midi(b), c: ch(c) }));
        const form = [0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, 4, 5, 6, 7];
        const mA = 'F#5 1.5 A5 .5 C#6 1  B5 1 G#5 1 E5 1  F#5 1.5 D5 .5 A5 1  F#5 2 D5 .5 E5 .5  G5 1.5 B5 .5 D6 1  C#6 1 A5 1 E5 1  D6 .5 C#6 .5 B5 1 F#5 1  E5 3';
        const mB = 'A5 .5 C#6 .5 F#6 1 E6 1  D6 .5 B5 .5 G#5 1 B5 1  A5 .5 F#5 .5 D6 1.5 C#6 .5  B5 2 F#5 1  G5 .5 B5 .5 E6 1 D6 1  C#6 .5 E6 .5 A6 1 E6 1  F#6 .5 E6 .5 C#6 .5 B5 .5 F#5 1  A5 3';
        const hum = () => (R() - .5) * .012;                                 // la cajita no es perfecta
        line(mA, 12).forEach(n => bar(S, box, T(n.b) + hum(), hz(n.m), .8, MBOX));
        line(mB, 36).forEach(n => bar(S, box, T(n.b) + hum(), hz(n.m), .72, MBOX));
        // eco de la melodía A, una octava abajo en la celesta (compás 13-20)
        line(mA, 36).forEach((n, i) => { if (i % 3 === 0) bar(S, cel, T(n.b + .03), hz(n.m - 12), .5, CELESTA); });
        const PENTA = [2, 4, 6, 9, 11];
        form.forEach((ci, k) => {
          const P = PR[ci], b0 = k * 3, t0 = T(b0), sec = k < 4 ? 0 : k < 12 ? 1 : k < 20 ? 2 : 3;
          pad(S, pd, t0, T(3) + .2, P.c, sec === 2 ? .5 : sec === 1 ? .4 : .5, 'ice');
          if (sec === 1 || sec === 2) subBass(S, low, t0, T(3) - .05, P.b, .55);
          else subBass(S, low, t0, T(3) - .05, P.b, .42);
          // arpegio de campanas de cristal (seis corcheas por compás)
          const pat = sec === 2 ? [0, 2, 3, 1, 3, 2] : [0, 1, 2, 3, 2, 1], up = P.c.map(m => m + 12);
          pat.forEach((ix, e) => {
            const v = (e === 0 ? .7 : .45) * (sec === 3 ? 1 - (k - 20) * .06 : sec === 0 ? 1.15 : 1);
            bar(S, arp, t0 + T(e / 2) + hum(), hz(up[ix] + (sec === 2 && e === 3 ? 12 : 0)), v, GLASS);
          });
          // destellos de hielo: notas altas y sueltas, con eco
          const nG = sec === 0 ? (k % 2) : 1 + (R() > .55 ? 1 : 0);
          for (let g = 0; g < nG; g++) {
            const e = Math.floor(R() * 6), m = 84 + PENTA[Math.floor(R() * 5)] + (R() > .6 ? 12 : 0);
            bar(S, gl, t0 + T(e / 2 + .25), hz(m), .3 + R() * .2, SPARK);
          }
        });
        const len = 72 * spb;
        air(S, wind, len, .05, 3, 1700);
        return len;
      }

      /* =====================================================
         TP3 · GALERÍA DE EMOCIONES — un espacio mental tranquilo, con sorpresas
         Forma: I (niebla: pad + arpegio de 5 sobre 8) · II (pulso, motivos de campana, acorde que se oscurece)
                · III (giro a sol menor, tresillos, un silencio, cascada) → la ola vuelve al principio
         ===================================================== */
      function tp3(S) {
        const spb = 60 / 90, T = b => b * spb, R = S.R;
        const pd = S.bus(.34, 0, .45), ar = S.bus(.3, 0, .32, .3), bel = S.bus(.36, .15, .5, .35), bs = S.bus(.4, 0, .1);
        const kk = S.bus(.42, 0, .1), clk = S.bus(.12, 0, .35, .25), sw = S.bus(.16, 0, .5);
        const CH = {
          F: ['F2', 'F3 A3 C4 E4 G4'], Am: ['A2', 'A3 C4 D4 E4 G4'], Dm: ['D2', 'D3 F3 A3 C4 E4'], Bb: ['Bb1', 'Bb3 D4 E4 F4 A4'],
          Bbm: ['Bb1', 'Bb3 Db4 F4 G4'], Gm: ['G2', 'G3 Bb3 D4 F4 A4'], Eb: ['Eb2', 'Eb3 G3 Bb3 D4 A4'], Cs: ['C2', 'C3 G3 C4 D4 G4'], C7: ['C2', 'C3 E3 G3 Bb3 D4']
        };
        const prog = 'F Am Dm Bb F Am Dm Bbm Gm Eb Cs C7'.split(' ').map(n => ({ b: midi(CH[n][0]), c: ch(CH[n][1]) }));
        prog.forEach((P, i) => {
          const b0 = i * 8, t0 = T(b0), part = i < 4 ? 1 : i < 8 ? 2 : 3;
          pad(S, pd, t0, T(8) + .25, P.c, part === 1 ? .72 : part === 2 ? .5 : .46, 'warm');
          if (part > 1 && i !== 9) subBass(S, bs, t0, T(8) - .1, P.b + 12, .5);
          if (i === 9) subBass(S, bs, t0 + T(4), T(4) - .1, P.b + 12, .4);
        });
        // arpegio: ciclo de 5 notas sobre corcheas (nunca cae igual en el compás)
        for (let b = 0; b < 96; b += .5) {
          const i = Math.floor(b / 8), P = prog[i], bar_ = Math.floor(b / 4), part = i < 4 ? 1 : i < 8 ? 2 : 3;
          if (bar_ === 18 || bar_ === 19) continue;                        // el silencio inesperado
          if (bar_ === 16 || bar_ === 17 || bar_ >= 20) continue;          // (en la parte III el arpegio cambia, abajo)
          if (R() < (part === 1 ? .2 : .08)) continue;
          const step = Math.round(b * 2), up = [...P.c.slice(1), P.c[0] + 12, P.c[1] + 12].slice(0, 5), m = up[step % 5] + (part === 2 ? 12 : 0);
          const acc = step % 3 === 0 ? 1 : .7;
          softPluck(S, ar, T(b), m, (part === 1 ? .55 : .42) * acc, part === 1 ? 1700 : 2400, .28);
        }
        // parte III: tresillos (4 notas en ciclo) y después semicorcheas en ciclo de 7 que se abren
        for (let b = 64; b < 72; b += 1 / 3) { const P = prog[8], s = Math.round(b * 3); softPluck(S, ar, T(b), P.c[1 + s % 4] + 12, s % 3 === 0 ? .4 : .26, 2000, .24); }
        for (let b = 80; b < 96; b += .25) {
          const P = prog[Math.floor(b / 8)], s = Math.round(b * 4), up = P.c.concat(P.c.map(m => m + 12));
          if (R() < .25) continue;
          const v = .14 + .22 * Math.sin(Math.PI * (b - 80) / 16);
          softPluck(S, ar, T(b), up[s % 7 + 1], v, 1200 + (b - 80) * 120, .2);
        }
        // motivos de campana (melodía que flota y aparece)
        const mot = [
          [32, 'r 1 A5 1.5 G5 .5 C6 3 r 2'], [40, 'r 2 E5 .5 G5 .5 D6 2 C6 1 r 2'], [48, 'r 1 F5 .5 A5 .5 E6 3 D6 1 r 2'], [56, 'r 1 Db6 1.5 C6 .5 F5 3 r 2'],
          [64, 'r 2 Bb5 .5 D6 .5 A5 3 r 2'], [72, 'r 1 G5 1 Bb5 1 D6 2 A5 1 r 2'], [80, 'r 4 D6 1 G5 3'], [88, 'r 2 E5 1 G5 1 Bb5 2 r 2']
        ];
        mot.forEach(([at, s]) => line(s, at).forEach(n => fmBell(S, bel, T(n.b), n.m, .42, 3.5, n.d > 2 ? 1.6 : 1.1)));
        // en la parte I, campanas sueltas que surgen y desaparecen
        for (let k = 0; k < 8; k++) { const P = prog[k >> 1], b = k * 4 + 1 + Math.floor(R() * 5) * .5; fmBell(S, bel, T(b), P.c[1 + Math.floor(R() * 4)] + 12, .42, 2.76, 1.4); }
        // sorpresa: una nota que se dobla (compás 12) y una que llega de lejos (compás 22)
        fmBell(S, bel, T(46.5), midi('E6'), .4, 3.5, 1.4, -180);
        fmBell(S, bel, T(86), midi('C7'), .22, 5.1, 2.2, 90);
        // pulso suave (no es una pista de baile: un latido lento)
        for (let br = 8; br < 24; br++) { if (br >= 16 && br < 20) continue; softKick(S, kk, T(br * 4), .7); softKick(S, kk, T(br * 4 + 2.75), .4); }
        // clics y gotitas: pequeñas percusiones que aparecen donde no se las espera
        for (let s = 0; s < 96 * 4; s++) {
          const b = s / 4, bar_ = Math.floor(b / 4), dens = bar_ < 8 ? .06 : bar_ < 16 ? .12 : bar_ === 20 ? .45 : .08;
          if (R() < dens) noiseHit(S, clk, T(b), 'bandpass', 2000 + R() * 6000, 6, .5 + R() * .4, .004, 0, R() * 1.6 - .8);
          if (R() < dens * .18) drop(S, clk, T(b), .45, 1400 + R() * 900, R() - .5);
        }
        swell(S, sw, T(88), T(8) - .05, ch('F3 C4 E4 A4'), .6);          // la ola que devuelve al principio
        return 96 * spb;
      }


    /* ---------- eco, reverb, loop sin costura y volumen parejo ---------- */
    function pingPong(N, time, fb) {
      const D = Math.round(time * SR), a = new Float32Array(D), b = new Float32Array(D), oL = new Float32Array(N), oR = new Float32Array(N);
      const k = 1 - Math.exp(-TAU * 3800 / SR); let lp = 0, p = 0;
      for (let i = 0; i < N; i++) {
        const ya = a[p], yb = b[p];
        lp += k * (S.eM[i] + yb * fb - lp);
        a[p] = lp; b[p] = ya; p = (p + 1) % D;
        oL[i] = ya * .8; oR[i] = yb * .8;
      }
      return [oL, oR];
    }
    function reverb(xM, N, rt, damp) {            // reverb de peines y pasatodos (tipo Freeverb)
      const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], aps = [556, 441, 341, 225], pre = Math.round(.02 * SR);
      const x = new Float32Array(N); let hp = 0, prev = 0; const hk = Math.exp(-TAU * 180 / SR);
      for (let i = pre; i < N; i++) { const v = xM[i - pre]; hp = hk * (hp + v - prev); prev = v; x[i] = hp * .03; }
      const outs = [];
      for (const sp of [0, 23]) {
        const o = new Float32Array(N);
        for (const c0 of combs) {
          const d = c0 + sp, buf = new Float32Array(d), g = Math.pow(10, -3 * d / SR / rt); let st = 0, p = 0;
          for (let i = 0; i < N; i++) { const y = buf[p]; st = y * (1 - damp) + st * damp; buf[p] = x[i] + st * g; p = p + 1 === d ? 0 : p + 1; o[i] += y; }
        }
        for (const a0 of aps) {
          const d = a0 + sp, buf = new Float32Array(d); let p = 0;
          for (let i = 0; i < N; i++) { const bo = buf[p], v = o[i]; buf[p] = v + bo * .5; o[i] = bo - v; p = p + 1 === d ? 0 : p + 1; }
        }
        outs.push(o);
      }
      return outs;
    }
    const rms = (a, n) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * a[i]; return Math.sqrt(s / n) || 1e-9; };

    const TRACKS = [
      { f: tp1, len: 128 * 60 / 132, seed: 11, rt: 1.3, damp: .35, wet: -13, delay: 60 / 132 * .75, fb: .25, level: -19 },
      { f: tp2, len: 72 * 60 / 72, seed: 22, rt: 4.2, damp: .15, wet: -5, delay: 60 / 72 * .75, fb: .42, level: -21 },
      { f: tp3, len: 96 * 60 / 90, seed: 33, rt: 3.4, damp: .4, wet: -7, delay: 60 / 90 * .75, fb: .38, level: -20.5 }
    ];
    return function render(n) {
      const o = TRACKS[n - 1], N = Math.round(o.len * SR), tot = N + 7 * SR;
      S = { len: tot, R: rng(o.seed), bus, dL: new Float32Array(tot), dR: new Float32Array(tot), rM: new Float32Array(tot), eM: new Float32Array(tot) };
      o.f(S);
      const [eL, eR] = pingPong(tot, o.delay, o.fb);
      for (let i = 0; i < tot; i++) { S.dL[i] += eL[i]; S.dR[i] += eR[i]; S.rM[i] += (eL[i] + eR[i]) * .25; }
      S.eM = null;
      const [wL, wR] = reverb(S.rM, tot, o.rt, o.damp);
      const dry = (rms(S.dL, N) + rms(S.dR, N)) / 2, wet = (rms(wL, N) + rms(wR, N)) / 2, wg = dry * Math.pow(10, o.wet / 20) / wet;
      const L = new Float32Array(N), R = new Float32Array(N);
      for (let i = 0; i < tot; i++) {
        const j = i < N ? i : i - N;                          // la cola del final suena sobre el comienzo: loop sin costura
        L[j] += S.dL[i] + wL[i] * wg; R[j] += S.dR[i] + wR[i] * wg;
      }
      const g = Math.pow(10, o.level / 20) / ((rms(L, N) + rms(R, N)) / 2);
      for (const a of [L, R]) for (let i = 0; i < N; i++) {  // volumen parejo entre los tres CDs + limitador suave
        let x = a[i] * g; const ax = Math.abs(x);
        if (ax > .7) x = Math.sign(x) * (.7 + .28 * Math.tanh((ax - .7) / .28));
        a[i] = x;
      }
      S = null;
      return [L, R];
    };
  }

  /* ---------- reproductor de la música de los CDs: una sola pista a la vez ---------- */
  const CDMUSIC = (function () {
    let worker = null, direct = null, ac = null, out = null, src = null, sg = null;
    let cur = 0, pos = 0, t0 = 0, want = false, token = 0, sleepT = 0;
    const raw = {}, bufs = {}, jobs = {}, waiting = {};
    // la grabación se hace en segundo plano (Web Worker) para no trabar las animaciones
    function viaWorker(n) {
      return new Promise((res, rej) => {
        try {
          if (!worker) {
            const code = 'const R=(' + MUSICA_SINTE.toString() + ')();onmessage=e=>{const n=e.data,r=R(n);postMessage({n,L:r[0],R:r[1]},[r[0].buffer,r[1].buffer]);};';
            const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
            worker = new Worker(url); URL.revokeObjectURL(url);
            worker.onmessage = e => { const w = waiting[e.data.n]; delete waiting[e.data.n]; if (!Object.keys(waiting).length) { worker.terminate(); worker = null; } if (w) w.res(e.data); };
            worker.onerror = ev => { if (ev && ev.preventDefault) ev.preventDefault(); const ws = Object.keys(waiting).map(k => waiting[k]); Object.keys(waiting).forEach(k => delete waiting[k]); if (worker) worker.terminate(); worker = null; ws.forEach(w => w.rej()); };
          }
          waiting[n] = { res, rej }; worker.postMessage(n);
        } catch (e) { rej(e); }
      });
    }
    function inPage(n) { return new Promise(res => setTimeout(() => { direct = direct || MUSICA_SINTE(); const r = direct(n); res({ L: r[0], R: r[1] }); }, 30)); }
    function prepare(n) {
      if (raw[n] || bufs[n]) return Promise.resolve();
      return jobs[n] || (jobs[n] = viaWorker(n).catch(() => inPage(n)).then(d => { raw[n] = d; delete jobs[n]; }, e => { delete jobs[n]; throw e; }));
    }
    function buffer(n) {                               // pasa la pista grabada a un búfer de audio (una sola vez)
      if (bufs[n]) return bufs[n];
      const d = raw[n], b = ac.createBuffer(2, d.L.length, 44100);
      if (b.copyToChannel) { b.copyToChannel(d.L, 0); b.copyToChannel(d.R, 1); } else { b.getChannelData(0).set(d.L); b.getChannelData(1).set(d.R); }
      delete raw[n]; return (bufs[n] = b);
    }
    function context() {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      if (!ac) { ac = new AC(); out = ac.createGain(); out.gain.value = .85; out.connect(ac.destination); }
      clearTimeout(sleepT); if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function halt() {                                  // apaga la fuente actual con un fundido cortito (sin clic)
      if (!src) return;
      const s = src, g = sg, t = ac.currentTime;
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .05);
      s.onended = () => { s.disconnect(); g.disconnect(); }; s.stop(t + .07);
      src = sg = null;
      clearTimeout(sleepT); sleepT = setTimeout(() => { if (!src && ac && ac.state === 'running') ac.suspend(); }, 400);
    }
    function start(n, off) {
      halt(); clearTimeout(sleepT);
      const b = buffer(n), s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + .03;
      s.buffer = b; s.loop = true;                     // loop exacto: la pista ya trae su propia costura invisible
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .05);
      s.connect(g); g.connect(out); s.start(t, off % b.duration);
      src = s; sg = g; t0 = t - off;
    }
    function where() { if (!src || !bufs[cur]) return pos; const d = bufs[cur].duration; return ((Math.max(0, ac.currentTime - t0) % d) + d) % d; }
    return {
      prepare(n) { prepare(n).catch(() => {}); },
      // PLAY: si es otro CD arranca desde el principio; si es el mismo, sigue desde donde quedó
      play(n, cb) {
        if (!context()) { cb('error'); return; }
        if (n !== cur) { halt(); pos = 0; cur = n; }
        if (src) { cb('play'); return; }
        want = true; const my = ++token;
        if (raw[n] || bufs[n]) { start(n, pos); cb('play'); return; }
        cb('loading');
        prepare(n).then(() => { if (want && my === token && cur === n) { start(n, pos); cb('play'); } },
                        () => { if (my === token) { want = false; cb('error'); } });
      },
      pause() { want = false; token++; pos = where(); halt(); },          // PAUSE: guarda el punto exacto
      stop() { want = false; token++; halt(); pos = 0; },                 // STOP: vuelve al comienzo
      get time() { return where(); },
      get busy() { return !!src || want; }
    };
  })();

  /* =========================================================
     SECCIÓN DE CADA CD: reproductor transparente + booklet de 12 páginas
     ========================================================= */
  const cdsec = document.getElementById('cdsec'), cdp = document.getElementById('cdp'), cbs = document.getElementById('cbscene');
  const cdecor = document.getElementById('cdecor'), cCtl = document.getElementById('cCtl'), cSt = document.getElementById('cSt');
  const cBack = document.getElementById('cBack'), cTtl = document.getElementById('cTtl'), cGo = document.getElementById('cGo');
  const cPlay = document.getElementById('cPlay'), cPause = document.getElementById('cPause'), cStop = document.getElementById('cStop');
  let muT = 0;

  // Reproductor: carcasa transparente (aros apilados), mecanismo interno, disco que gira y tapa cristalina
  (function buildPlayer() {
    let h = '<div class="cp-sh"></div><div class="cp-body">';
    for (let i = 0; i <= 8; i++) h += `<i class="cp-l cpl" style="--z:${(i / 8).toFixed(3)}"></i>`;
    h += '<i class="cp-l cp-floor"></i><i class="cp-it cp-pcb"></i><i class="cp-it cp-motor"></i>';
    for (let i = 0; i < 14; i++) h += `<i class="cp-it cp-rib" style="--a:${-45 + i * 7}deg"></i>`;
    h += '<i class="cp-it cp-led"></i><div class="cp-dz"><div class="cp-disc"><span class="cp-dl"></span><i class="cp-dm"></i></div></div>' +
      '<i class="cp-it cp-hub"></i><i class="cp-l cp-lid"></i></div>';
    cdp.innerHTML = h;
  })();

  // PLAY / PAUSE / STOP: el disco gira sólo mientras suena la música de ese CD
  function setPlay(v, txt) {
    cdsec.classList.toggle('playing', v); cdsec.classList.toggle('stopped', txt === 'DETENIDO');
    cSt.textContent = txt || (v ? 'REPRODUCIENDO' : 'EN PAUSA');
  }
  function resetDisc() { const d = cdp.querySelector('.cp-disc'); d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
  function cdPlay() {
    if (!cdOpen) return;
    if (AUD) { const pr = AUD.play(); if (pr && pr.catch) pr.catch(() => setPlay(false)); setPlay(true); return; }
    const n = curCD;
    CDMUSIC.play(n, st => {
      if (!cdOpen || curCD !== n) return;
      if (st === 'loading') setPlay(false, 'PREPARANDO…');
      else setPlay(st === 'play');
    });
  }
  function cdPause() { CDMUSIC.pause(); if (AUD) AUD.pause(); setPlay(false); }
  function cdStop() {
    CDMUSIC.stop(); if (AUD) { AUD.pause(); try { AUD.currentTime = 0; } catch (e) {} }
    setPlay(false, 'DETENIDO'); resetDisc();
  }
  cPlay.addEventListener('click', cdPlay);
  cPause.addEventListener('click', cdPause);
  cStop.addEventListener('click', cdStop);
  // si la pestaña queda oculta, la música se pausa
  document.addEventListener('visibilitychange', () => { if (document.hidden && cdOpen && (CDMUSIC.busy || cdsec.classList.contains('playing'))) cdPause(); });

  // EXPLORAR PROYECTO ↗: abre la URL del CD actual (PROYECTOS). Sin URL, no hace nada.
  const projUrl = () => ((PROYECTOS[curCD - 1] && PROYECTOS[curCD - 1].url) || '').trim();
  cGo.addEventListener('click', () => { const u = projUrl(); if (u) window.open(u, '_blank', 'noopener'); });

  // Booklet de cada CD (se arma la primera vez que se abre)
  const BKS = [];
  function cdBook(n) {
    if (BKS[n]) return BKS[n];
    const T = CDT[n - 1], root = bdiv('bkr'), c1 = BC[T.k1][0], c2 = BC[T.k2][0];
    root.style.display = 'none'; root.style.setProperty('--bd', c1); root.style.setProperty('--ink', T.ink);
    cbs.append(root);
    BKS[n] = makeBook({
      root, sec: cdsec, ar: 1, mg: .02, zoom: 1,
      pw: () => CDPW,
      pages: bkPages(T),
      insideDef: { bg: T.sf, items: [SH_(T.a, 56, 56, 40, T.k1), SH_(T.b, 10, 14, 24, T.k2), TX_(10, 80, 'Booklet\nTP 0' + n, 2.4, 'k')] },
      endDef: { bg: T.sf, items: [SH_(T.b, 12, 14, 36, T.k2), SH_(T.a, 54, 50, 30, T.k1), TX_(10, 84, 'Multimedia II\nUn archivo personal', 2.4, 'k')] },
      coverCss: CD_COVERS[n - 1],
      coverHtml: `<small>Multimedia II</small><strong>0${n}</strong><em>${T.name.toUpperCase()}</em>`,
      backCss: `radial-gradient(circle at 68% 34%,${W} 0 16%,transparent 16.5%),radial-gradient(circle at 28% 70%,${c2} 0 22%,transparent 22.5%),${c1}`,
      ind: document.getElementById('cInd'), hint: document.getElementById('cHint'),
      prev: document.getElementById('cPrev'), next: document.getElementById('cNext')
    });
    return BKS[n];
  }

  /* Composición (restaurada): reproductor GRANDE y recortado en el borde izquierdo (se ve más o menos la mitad)
     · booklet grande, de frente, a la derecha. Escala del reproductor: pd · recorte: px · tamaño del booklet: CDPW */
  function cdlayout() {
    const Wd = innerWidth, Hd = innerHeight, wide = Wd / Hd > 1.05;
    let pd, px, py, bx, by, cx, cy, gy;
    if (wide) {
      pd = Math.min(Wd * .66, Hd * 1.45); px = Wd * .03; py = Hd * .5;
      CDPW = Math.min(Wd * .25, Hd * .5); bx = Wd * .69; by = Hd * .47;
      cx = px + pd * .25; cy = Hd - 56;                      // PLAY / PAUSE en la parte visible del reproductor
      gy = Math.max(66, by - CDPW / 2 - 58);                 // EXPLORAR PROYECTO, sobre el booklet
    } else {
      pd = Math.min(Wd * 1.2, Hd * .46); px = 0; py = Hd * .24;
      CDPW = Math.min(Wd * .4, Hd * .24); bx = Wd * .5; by = Hd * .66;
      cx = Wd * .5; cy = Hd * .46;
      gy = by - CDPW / 2 - 46;
    }
    cdp.style.setProperty('--pd', pd + 'px'); cdp.style.left = px + 'px'; cdp.style.top = py + 'px';
    cdp.parentElement.style.perspectiveOrigin = `${px}px ${py}px`;
    cbs.style.perspectiveOrigin = `${bx}px ${by}px`;
    cCtl.style.left = cx + 'px'; cCtl.style.top = cy + 'px';
    cGo.style.left = bx + 'px'; cGo.style.top = gy + 'px';
    const B = BKS[curCD]; B.root.style.left = bx + 'px'; B.root.style.top = by + 'px'; B.layout();
  }

  function openCD(n, from) {
    if (cdOpen || fotoOpen || bookOpen || noteOpen || tapeOpen || STATE.studioOpen) return;
    cdOpen = true; closePanel(); curCD = n;
    const T = CDT[n - 1], r = from.getBoundingClientRect(), st = cdsec.style;
    st.setProperty('--ox', (r.left + r.width / 2) + 'px'); st.setProperty('--oy', (r.top + r.height / 2) + 'px');
    st.background = `radial-gradient(ellipse at 28% 12%,#fff,${T.bg} 78%)`;
    T.disc.forEach((c, i) => st.setProperty('--d' + (i + 1), c)); st.setProperty('--tc', T.col); st.setProperty('--ti', T.ink);
    cdecor.style.background = T.decor;
    cdp.querySelector('.cp-dl').textContent = 'TP 0' + n;
    cTtl.textContent = `TP 0${n} · ${T.name.toUpperCase()}`;
    const hasUrl = !!projUrl();                              // sin enlace configurado, el botón queda deshabilitado
    cGo.classList.toggle('off', !hasUrl); cGo.setAttribute('aria-disabled', hasUrl ? 'false' : 'true');
    cGo.setAttribute('aria-label', 'Explorar proyecto: ' + T.name + (hasUrl ? '' : ' (enlace próximamente)'));
    CDMUSIC.stop();                                          // nunca suenan dos pistas: lo anterior se corta
    AUD = T.audio ? new Audio(T.audio) : null;
    if (AUD) { AUD.preload = 'none'; AUD.loop = true; AUD.onerror = () => setPlay(false); }
    setPlay(false); resetDisc();
    clearTimeout(muT); muT = setTimeout(() => { if (cdOpen && !AUD) CDMUSIC.prepare(curCD); }, 1500);   // se graba en segundo plano (no suena)
    BKS.forEach(b => { if (b) { b.root.style.display = 'none'; b.setOn(false); } });
    const B = cdBook(n); B.root.style.display = ''; B.reset(); AB = B;
    cdlayout(); B.setOn(true);
    cdsec.classList.remove('zm', 'pan');
    cdsec.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void cdsec.offsetWidth; cdsec.classList.add('on');
    clearTimeout(zmT); zmT = setTimeout(() => { if (cdOpen) cdsec.classList.add('zm'); }, 1350);
    setTimeout(() => { if (cdOpen) cBack.focus({ preventScroll: true }); }, 450);
  }
  function closeCD() {
    if (!cdOpen) return;
    cdStop(); AUD = null; clearTimeout(muT); clearTimeout(zmT); cdsec.classList.remove('zm', 'pan');
    if (AB) AB.setOn(false); AB = null;
    cdOpen = false; cdsec.classList.remove('on'); cdsec.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && cdsec.contains(document.activeElement)) document.activeElement.blur();
  }
  cdsec.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCD(); });

  /* =========================================================
     BLOC DE NOTAS (se abre con doble clic en el bloc de la estantería)
     Un cuaderno de espiral que se hojea con el mismo mecanismo que el álbum. El contenido sale de NOTA (arriba).
       Primera doble página: tu foto (izquierda) + título y presentación (derecha) · después, la reflexión página por página.
     ========================================================= */
  const note = document.getElementById('note'), nbk = document.getElementById('nbk'), nBack = document.getElementById('nBack');
  const NHEAD = ['MULTIMEDIA II', 'RECORRIDO PERSONAL'];
  const NY = 20;                                   // el primer renglón empieza a 20u del borde superior (--rt)

  function noteFoto() {                            // foto impresa: tu imagen o el espacio de prueba
    const f = NOTA.foto || {};
    const img = f.src ? `<img src="${esc(f.src)}" alt="${esc(f.alt || '')}" draggable="false" onload="var s=this.parentNode.querySelector('span');if(s)s.remove()" onerror="this.remove()">` : '';
    return `<div class="nfr"><i class="ntape"></i><div class="nimg"><span>TU FOTO<br>AQUÍ</span>${img}</div><div class="ncap">${esc(f.pie || '')}</div></div>`;
  }
  function notePages() {
    const out = (NOTA.paginas || []).filter(p => p && p.length).map((paras, i) => {
      // el texto se apoya en los renglones; la primera página lleva el título arriba (si fuera largo, el texto baja solo)
      const it = { t: 'para', x: 16, y: NY, ln: 0, w: 76, size: 3.3, text: paras };
      if (i === 0 && NOTA.titulo) { it.title = NOTA.titulo; it.tsize = 5.2; }
      return { cls: 'npg', head: NHEAD, items: [it] };
    });
    if (out.length % 2) out.push({ cls: 'npg', head: NHEAD, items: [] });   // cada hoja tiene dos caras
    return out;
  }

  const NB = makeBook({
    root: nbk, sec: note, ar: 1.4, mg: .012, zoom: 1, spring: 7, spiral: 1, noun: 'EL BLOC',
    pw: () => innerWidth < 700 ? Math.min(innerWidth * .47, (innerHeight - 150) / 1.4) : Math.min(innerWidth * .44, (innerHeight - 170) / 1.4),
    pages: notePages(),
    insideDef: { cls: 'npg', head: NHEAD, items: [                                 // izquierda de la primera doble página: tu foto
      { t: 'html', cls: 'bnfoto', x: 20, y: 24, w: 60, rot: -2.2, html: noteFoto() },
      DO_('star', 72, 114, 9, 12, 'm'), DO_('wave', 20, 122, 30, 0, 'a')
    ] },
    endDef: { cls: 'npg', head: NHEAD, items: [                                    // última página: cierre
      DO_('star', 70, 32, 10, -8, 'm'), SH_('circle', 64, 96, 16, 'c2'),
      TX_(16, 118, 'Multimedia II\nUn archivo personal', 2.4, 'k')
    ] },
    coverCss: `linear-gradient(${M} 0 0) 0 0/100% 16% no-repeat,repeating-linear-gradient(#fff 0 calc(var(--u) * 6.4 - 1px),#e2e2e2 calc(var(--u) * 6.4 - 1px) calc(var(--u) * 6.4))`,
    coverCls: 'nc',
    coverHtml: `<small>MULTIMEDIA II</small><div class="nclab"><b>BLOC DE NOTAS</b><span>${esc(NOTA.titulo || '')}</span></div>`,
    backCss: '#E9E7E2',
    ind: document.getElementById('nInd'), hint: document.getElementById('nHint'),
    prev: document.getElementById('nPrev'), next: document.getElementById('nNext')
  });
  nbk.style.setProperty('--bd', '#DAD7D0');        // cartón de la tapa y la contratapa (gris claro)
  let nzT = 0;

  function openNote(from) {
    if (noteOpen || fotoOpen || bookOpen || cdOpen || tapeOpen || STATE.studioOpen) return;
    noteOpen = true; closePanel();
    const r = from.getBoundingClientRect();
    note.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); note.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    note.classList.remove('zm', 'pan');
    NB.reset(); NB.layout(); NB.setOn(true); AB = NB;
    note.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void note.offsetWidth; note.classList.add('on');
    clearTimeout(nzT); nzT = setTimeout(() => { if (noteOpen) note.classList.add('zm'); }, 1350);
    setTimeout(() => { if (noteOpen) nBack.focus({ preventScroll: true }); }, 450);
  }
  function closeNote() {
    if (!noteOpen) return;
    clearTimeout(nzT); NB.setOn(false); AB = null;
    note.classList.remove('zm', 'pan');
    noteOpen = false; note.classList.remove('on'); note.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && note.contains(document.activeElement)) document.activeElement.blur();
  }
  note.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeNote(); });

  /* =========================================================
     FICHA DE CADA CASSETTE (doble clic en un cassette de la estantería)
     La hojita se completa desde FICHAS · el cassette es una copia del de la estantería (el original no se toca).
     ========================================================= */
  const tapesec = document.getElementById('tapesec'), tStage = document.getElementById('tStage'), tCase = document.getElementById('tCase');
  const tBack = document.getElementById('tBack');
  const TP_COL = { 1: M, 2: C, 3: V };
  // Símbolo propio para IA (no es el logo de ninguna marca)
  const IA_SYMBOL = `<svg viewBox="0 0 112 112" fill="none" aria-hidden="true">
    <circle cx="56" cy="56" r="50" fill="${G}"/>
    <path d="M56 22C58.5 44 68 53.5 90 56C68 58.5 58.5 68 56 90C53.5 68 44 58.5 22 56C44 53.5 53.5 44 56 22Z" fill="${A}"/>
    <path d="M84 20C85 27 88 30 95 31C88 32 85 35 84 42C83 35 80 32 73 31C80 30 83 27 84 20Z" fill="${M}"/>
    <circle cx="28" cy="84" r="6" fill="${C}"/></svg>`;

  function fillTape(o) {
    const F = FICHAS[o.id] || {}, T = TOOLS.find(t => t[0] === o.id), i = TOOLS.indexOf(T);
    const col = (T[3] === K || T[3] === W) ? T[5] : T[3];
    tapesec.style.setProperty('--tc', col);
    document.getElementById('tTtl').textContent = 'FICHA · ' + (F.nombre || T[1]).toUpperCase();
    document.getElementById('tSpine').textContent = 'MULTIMEDIA II · ' + T[2].toUpperCase();
    document.getElementById('tNum').textContent = 'HERRAMIENTA ' + two(i + 1) + ' / ' + two(TOOLS.length);
    document.getElementById('tName').textContent = F.nombre || T[1];
    document.getElementById('tQue').textContent = F.que || '';
    document.getElementById('tUso').textContent = F.uso || '';
    document.getElementById('tTps').innerHTML = (F.tps || []).map(n =>
      `<span style="--pc:${TP_COL[n]}"><i></i>TP 0${n} · ${esc(CDS[n - 1][0])}</span>`).join('');
    const lg = document.getElementById('tLogo');
    lg.className = 'tlogo'; lg.innerHTML = '';
    const ph = () => { lg.className = 'tlogo ph'; lg.innerHTML = 'LOGO OFICIAL<br>' + esc((F.nombre || T[1]).toUpperCase()); };
    if (F.logo) {
      const im = new Image(); im.alt = 'Logo de ' + (F.nombre || T[1]); im.draggable = false;
      im.onerror = ph; im.src = F.logo; lg.append(im);
    } else if (o.id === 'ia') lg.innerHTML = IA_SYMBOL;
    else ph();
    // el mismo cassette de la estantería (copia sin interacción), mostrando su portada
    tCase.innerHTML = '';
    const el = build({ ...o, dbl: null, x: 0, y: 0, ry: -62 });
    el.tabIndex = -1; el.removeAttribute('role'); el.setAttribute('aria-hidden', 'true');
    tCase.append(el);
  }
  function tapeLayout() {
    const tall = innerWidth / innerHeight < 1;      // pantalla vertical: hoja arriba, cassette abajo
    tStage.classList.toggle('tall', tall);
    const s = tall ? Math.min(1, (innerWidth - 16) / 620, (innerHeight - 80) / 1080) : Math.min(1, (innerWidth - 24) / 960, (innerHeight - 90) / 760);
    tStage.style.setProperty('--ts', s.toFixed(4));
  }
  function openTape(o, from) {
    if (tapeOpen || fotoOpen || bookOpen || cdOpen || noteOpen || STATE.studioOpen) return;
    tapeOpen = true; closePanel();
    const r = from.getBoundingClientRect();
    tapesec.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); tapesec.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    fillTape(o); tapeLayout();
    tapesec.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void tapesec.offsetWidth; tapesec.classList.add('on');
    setTimeout(() => { if (tapeOpen) tBack.focus({ preventScroll: true }); }, 450);
  }
  function closeTape() {
    if (!tapeOpen) return;
    tapeOpen = false; tapesec.classList.remove('on'); tapesec.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && tapesec.contains(document.activeElement)) document.activeElement.blur();
  }
  tapesec.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeTape(); });
  window.addEventListener('keydown', e => { if (tapeOpen && e.key === 'Escape') closeTape(); });
  window.addEventListener('resize', () => { if (tapeOpen) tapeLayout(); });

  // Teclado de las secciones: Esc sale · ← → pasan de página · + − 0 zoom del álbum
  window.addEventListener('keydown', e => {
    if (!AB) return;
    if (e.key === 'Escape') { if (bookOpen) closeBook(); else if (noteOpen) closeNote(); else closeCD(); }
    else if (e.key === 'ArrowRight') AB.flip(1);
    else if (e.key === 'ArrowLeft') AB.flip(-1);
    else AB.key(e);
  });
  window.addEventListener('resize', () => { if (bookOpen) ALB.layout(); if (cdOpen) cdlayout(); if (noteOpen) NB.layout(); });

  home(false);
})();
/* =========================================================
   ESTUDIO DE SONIDO (parte 2 del JavaScript)
   Se abre con doble clic en los auriculares. Usa los datos de la parte 1 (window.ARCHIVO_DATA).
   Los cassettes de la bandeja son COPIAS de los cinco de la estantería: los originales no se tocan.
   ========================================================= */
(() => {
  'use strict';
  const D = window.ARCHIVO_DATA, STATE = window.ARCHIVO_STATE;
  if (!D || !STATE) return;                       // si la parte 1 no cargó, no hace nada
  const { TOOLS, M, C, A, K, W } = D, V = D.V || '#7A5BFF';

  /* ===== TEXTOS Y SONIDO DE CADA HERRAMIENTA (EDITÁ ACÁ) =====
     desc  → descripción breve de la herramienta (sin usos personales inventados: completala con tu experiencia)
     audio → ruta de TU archivo de audio (ej: 'p5.mp3'). Vacío = suena un sintetizador generativo sencillo y original.
     wave / root / bpm → timbre, nota base (Hz) y tempo del sintetizador cuando esa herramienta está insertada. */
  const CFG = {
    p5:       { desc: 'Biblioteca de JavaScript para programación creativa y arte interactivo.', audio: '', wave: 'triangle', root: 261.63, bpm: 96 },
    resolume: { desc: 'Software para mezclar video en vivo y hacer videomapping.', audio: '', wave: 'sine', root: 196, bpm: 84 },
    premiere: { desc: 'Software de edición y montaje de video.', audio: '', wave: 'triangle', root: 220, bpm: 78 },
    ml5:      { desc: 'Biblioteca de aprendizaje automático para la web, pensada para el arte y el diseño.', audio: '', wave: 'sine', root: 293.66, bpm: 108 },
    ia:       { desc: 'Herramientas de inteligencia artificial exploradas durante la cursada.', audio: '', wave: 'triangle', root: 246.94, bpm: 90 }
  };
  const DEFV = { wave: 'sine', root: 220, bpm: 84 };

  /* =========================================================
     JUEGO DE COMBINACIONES (EDITÁ ACÁ)
     Cada TP tiene una o más parejas correctas de cassettes. Se usan los id de las herramientas:
       'p5' (p5.js) · 'resolume' (Resolume Arena) · 'premiere' (Adobe Premiere Pro) · 'ml5' (ml5.js) · 'ia' (Inteligencia artificial)
     El orden dentro de cada pareja no importa (IA + p5.js = p5.js + IA).
     Si una misma pareja corresponde a dos TP, al insertarla se descubren las dos a la vez.
     ========================================================= */
  const RETOS = [
    { tp: 1, nombre: 'El Festín Peludo', color: M, suave: 'rgba(255,82,177,.12)',
      parejas: [['ia', 'p5']] },
    { tp: 2, nombre: 'El Eco del Hielo', color: C, suave: 'rgba(146,218,255,.22)',
      parejas: [['ia', 'resolume'], ['ia', 'premiere']] },
    { tp: 3, nombre: 'Galería de Emociones', color: V, suave: 'rgba(122,91,255,.12)',
      parejas: [['p5', 'ml5'], ['p5', 'ia']] }
  ];

  /* ===== ELEMENTOS ===== */
  const $ = id => document.getElementById(id);
  const studio = $('studio'), desk = $('sdesk'), tray = $('sTray'), vp = $('viewport'), zoomBox = $('zoom');
  const cv = $('sCv'), g = cv.getContext('2d'), cv2 = $('sCv2'), g2 = cv2.getContext('2d');
  const sTag = $('sTag'), sName = $('sName'), sDesc = $('sDesc'), sL = $('sL'), sR = $('sR'), sSt = $('sSt'), sSt2 = $('sSt2'), sHint = $('sHint');
  const bPlay = $('sPlay'), bMute = $('sMute'), bRst = $('sRst'), sBack = $('sBack');
  const slots = [...document.querySelectorAll('.sslot')].sort((a, b) => a.dataset.s - b.dataset.s);
  const knobs = {}; document.querySelectorAll('.sknob').forEach(k => knobs[k.dataset.k] = k);
  const faders = [...document.querySelectorAll('.sfd')].sort((a, b) => a.dataset.c - b.dataset.c);
  const chBtns = [...document.querySelectorAll('.sch')].sort((a, b) => a.dataset.c - b.dataset.c);
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ===== ESTADO ===== */
  const DEF = { vol: .7, tone: .8, fx: .25 };
  const S = { playing: false, mute: false, vol: DEF.vol, tone: DEF.tone, fx: DEF.fx, ch: [.7, .7, .7, .7], on: [true, true, true, true], deck: [null, null], active: -1 };
  const toolOf = k => (S.deck[k] === null ? null : TOOLS[S.deck[k]]);
  const cfgOf = T => (T ? CFG[T[0]] : null);
  const themeCol = () => {                       // color de la herramienta activa (si es negro o blanco, usa su acento)
    const T = toolOf(S.active);
    if (!T) return C;
    return (T[3] === K || T[3] === W) ? T[5] : T[3];
  };

  /* ===== BANDEJA DE CASSETTES (copias de los 5 originales) ===== */
  const cells = TOOLS.map((T, i) => {
    const stc = document.createElement('div'); stc.className = 'stc';
    const cas = document.createElement('div'); cas.className = 'scas'; cas.dataset.i = i;
    cas.tabIndex = 0; cas.setAttribute('role', 'button'); cas.setAttribute('aria-label', 'Cassette ' + T[1] + ' (Enter para insertar)');
    cas.style.setProperty('--sh', T[3]); cas.style.setProperty('--si', T[4]);
    cas.innerHTML = `<div class="lab" style="border-top-color:${T[5]}">${T[1]}</div><div class="win"><i class="rl"></i><i class="rl r"></i></div>`;
    stc.append(cas); tray.append(stc);
    return { stc, cas };
  });

  /* ===== AUDIO (se crea recién cuando tocás PLAY: nunca suena solo) ===== */
  let actx = null, master, an, lp, bus, dly, fb, wetG, runG, chG = [], noiseBuf, sched = 0, step = 0, nextT = 0, td, fd;
  const fileEls = {};
  function audio() {
    if (actx) { if (actx.state === 'suspended') actx.resume(); return actx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
    master = actx.createGain(); an = actx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .7;
    lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .7;
    bus = actx.createGain(); runG = actx.createGain(); runG.gain.value = 0;
    dly = actx.createDelay(1); dly.delayTime.value = .32; fb = actx.createGain(); fb.gain.value = .38; wetG = actx.createGain();
    runG.connect(bus); bus.connect(lp); lp.connect(master); lp.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wetG); wetG.connect(master);
    master.connect(an); an.connect(actx.destination);
    for (let c = 0; c < 4; c++) { const gn = actx.createGain(); gn.connect(runG); chG.push(gn); }
    noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    td = new Uint8Array(an.fftSize); fd = new Uint8Array(an.frequencyBinCount);
    applyAudio();
    return actx;
  }
  // Perillas, deslizadores y botones → parámetros de audio
  function applyAudio() {
    if (!actx) return;
    const t = actx.currentTime;
    master.gain.setTargetAtTime(S.mute ? 0 : S.vol * .6, t, .03);
    lp.frequency.setTargetAtTime(300 * Math.pow(60, S.tone), t, .03);   // filtro: 300 Hz … 18 kHz
    wetG.gain.setTargetAtTime(S.fx * .7, t, .05);                       // intensidad = eco
    for (let c = 0; c < 4; c++) chG[c].gain.setTargetAtTime(S.on[c] ? S.ch[c] : 0, t, .03);
  }
  const voice = () => cfgOf(toolOf(S.active)) || DEFV;
  const SCALE = [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5, 2];                     // pentatónica menor
  function osc(type, f, t, att, dur, vol, out) {
    const o = actx.createOscillator(), gn = actx.createGain();
    o.type = type; o.frequency.value = f;
    gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + att); gn.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(gn); gn.connect(out); o.start(t); o.stop(t + dur + .05);
  }
  function playStep(s, t, v, spb) {
    if (s % 8 === 0) osc('sine', v.root / 2, t, .01, .55, .5, chG[0]);                                 // canal 1: bajo
    if (s === 0) [1, 6 / 5, 3 / 2].forEach(r => osc('triangle', v.root * r, t, .7, spb * 15, .09, chG[1]));   // canal 2: acorde
    if (s % 4 === 2 || (s % 2 === 0 && Math.random() < .45)) {                                          // canal 3: notas sueltas
      osc(v.wave, v.root * 2 * SCALE[Math.floor(Math.random() * SCALE.length)], t, .01, .4, .16, chG[2]);
    }
    if (s % 2 === 1) {                                                                                   // canal 4: ritmo suave
      const src = actx.createBufferSource(), hp = actx.createBiquadFilter(), gn = actx.createGain();
      src.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 6500;
      gn.gain.setValueAtTime(.07, t); gn.gain.exponentialRampToValueAtTime(.0008, t + .06);
      src.connect(hp); hp.connect(gn); gn.connect(chG[3]); src.start(t); src.stop(t + .08);
    }
  }
  function startSynth() {
    const a = audio(); if (!a) return;
    stopSynth(); step = 0; nextT = a.currentTime + .08;
    sched = setInterval(() => {
      const v = voice(), spb = 60 / v.bpm / 4;
      while (nextT < a.currentTime + .18) { playStep(step, nextT, v, spb); nextT += spb; step = (step + 1) % 16; }
    }, 30);
  }
  function stopSynth() { clearInterval(sched); sched = 0; }
  // Archivo de audio propio de la herramienta insertada (si lo cargaste en CFG)
  function startFile(id, src) {
    const a = audio(); if (!a) return false;
    let el = fileEls[id];
    if (!el) {
      el = fileEls[id] = new Audio(src); el.loop = true; el.preload = 'auto';
      el.onerror = () => { el._bad = true; if (S.playing) syncSound(); };
      try { a.createMediaElementSource(el).connect(bus); el._routed = true; } catch (_) { el._routed = false; }
    }
    el.muted = S.mute && !el._routed;
    const pr = el.play(); if (pr && pr.catch) pr.catch(() => {});
    bus.gain.setTargetAtTime(1, a.currentTime, .02);
    return true;
  }
  // Decide qué suena según el estado (PLAY/PAUSE y cassette activo)
  function syncSound() {
    stopSynth(); Object.values(fileEls).forEach(el => el.pause());
    if (!actx && !S.playing) return;
    if (!S.playing) { runG.gain.setTargetAtTime(0, actx.currentTime, .05); return; }
    const a = audio(); if (!a) return;
    const T = toolOf(S.active), c = cfgOf(T);
    if (c && c.audio && !(fileEls[T[0]] && fileEls[T[0]]._bad)) {
      runG.gain.setTargetAtTime(0, a.currentTime, .03);
      startFile(T[0], c.audio);
    } else {
      runG.gain.setTargetAtTime(1, a.currentTime + .05, .03);
      startSynth();
    }
  }

  /* ===== PERILLAS Y DESLIZADORES ===== */
  function bindDrag(el, get, set, sens) {
    let d = null;
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); d = { y: e.clientY, v: get(), id: e.pointerId };
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      el.focus({ preventScroll: true });
    });
    el.addEventListener('pointermove', e => { if (d && e.pointerId === d.id) set(lim(d.v + (d.y - e.clientY) / sens(), 0, 1)); });
    const end = e => { if (d && e.pointerId === d.id) d = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', e => { e.preventDefault(); set(lim(get() - Math.sign(e.deltaY) * .04, 0, 1)); }, { passive: false });
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); set(lim(get() + .05, 0, 1)); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); set(lim(get() - .05, 0, 1)); }
    });
  }
  const deskScale = () => parseFloat(desk.style.getPropertyValue('--ss')) || 1;
  function setKnob(name, v) {
    S[name] = v; const el = knobs[name];
    el.style.setProperty('--a', (-135 + v * 270) + 'deg'); el.setAttribute('aria-valuenow', Math.round(v * 100));
    applyAudio();
  }
  function setFader(c, v) {
    S.ch[c] = v; faders[c].style.setProperty('--v', v); faders[c].setAttribute('aria-valuenow', Math.round(v * 100));
    applyAudio();
  }
  Object.keys(knobs).forEach(n => {
    knobs[n].setAttribute('aria-valuemin', 0); knobs[n].setAttribute('aria-valuemax', 100);
    bindDrag(knobs[n], () => S[n], v => setKnob(n, v), () => 160);
    setKnob(n, S[n]);
  });
  faders.forEach((f, c) => {
    f.tabIndex = 0; f.setAttribute('role', 'slider'); f.setAttribute('aria-label', 'Canal ' + (c + 1));
    bindDrag(f, () => S.ch[c], v => setFader(c, v), () => 150 * deskScale());
    setFader(c, S.ch[c]);
  });

  /* ===== BOTONES ===== */
  function uiPlay() {
    bPlay.classList.toggle('on', S.playing); bPlay.textContent = S.playing ? 'PAUSE' : 'PLAY';
    sSt.textContent = S.playing ? 'REPRODUCIENDO' : 'EN PAUSA';
  }
  bPlay.addEventListener('click', () => { S.playing = !S.playing; uiPlay(); syncSound(); });
  bMute.addEventListener('click', () => {
    S.mute = !S.mute; bMute.classList.toggle('on', S.mute);
    applyAudio(); const T = toolOf(S.active), el = T && fileEls[T[0]]; if (el && !el._routed) el.muted = S.mute;
  });
  chBtns.forEach((b, c) => b.addEventListener('click', () => { S.on[c] = !S.on[c]; b.classList.toggle('on', S.on[c]); applyAudio(); }));
  bRst.addEventListener('click', () => {            // reinicia todo: cassettes a la bandeja, controles y reproducción
    slots.forEach((_, k) => eject(k));
    S.playing = false; S.mute = false; bMute.classList.remove('on');
    Object.keys(DEF).forEach(n => setKnob(n, DEF[n]));
    S.on = [true, true, true, true]; chBtns.forEach(b => b.classList.add('on'));
    faders.forEach((_, c) => setFader(c, .7));
    uiPlay(); syncSound(); refresh();
  });

  /* ===== INSERTAR / RETIRAR CASSETTES ===== */
  const free = () => S.deck.indexOf(null);
  const slotHit = (x, y) => slots.find((s, k) => {
    if (S.deck[k] !== null) return false;
    const r = s.getBoundingClientRect();
    return x > r.left - 16 && x < r.right + 16 && y > r.top - 16 && y < r.bottom + 16;
  });
  const delta = (a, b) => ({ x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2) });

  function insert(i, k) {
    if (S.deck[k] !== null) { back(i); return; }
    S.deck[k] = i;                                   // se reserva ya, así no se duplica
    const { cas, stc } = cells[i], slot = slots[k];
    const d = delta(slot.getBoundingClientRect(), stc.getBoundingClientRect()), sc = Math.min(1, slot.offsetWidth / cas.offsetWidth * .85);
    cas.classList.remove('drag'); cas.classList.add('fly');
    cas.style.transform = `translate(${d.x}px,${d.y}px) scale(${sc})`;
    slots.forEach(s => s.classList.remove('hot'));
    setTimeout(() => { cas.style.opacity = '0'; }, 380);
    setTimeout(() => {                               // aterriza: el cassette encaja en la ranura
      cas.classList.remove('fly'); cas.style.transform = ''; cas.style.visibility = 'hidden';
      const T = TOOLS[i], ins = slot.querySelector('.sins');
      ins.style.setProperty('--sh', T[3]); ins.style.setProperty('--si', T[4]);
      ins.textContent = T[1]; ins.title = 'Clic para retirar';
      slot.classList.add('full'); S.active = k;
      refresh(); if (S.playing) syncSound();
      checkPair();                                   // con los dos cassettes puestos, el tablero comprueba la pareja
    }, 520);
  }
  function eject(k) {
    const i = S.deck[k]; if (i === null) return;
    const { cas, stc } = cells[i], slot = slots[k];
    slot.classList.remove('full', 'hot'); S.deck[k] = null;
    if (S.active === k) S.active = S.deck[1 - k] !== null ? 1 - k : -1;
    // vuelve a la bandeja: sale de la ranura y se desliza hasta su lugar
    const d = delta(slot.getBoundingClientRect(), stc.getBoundingClientRect());
    cas.classList.remove('fly'); cas.style.visibility = 'visible'; cas.style.opacity = '0';
    cas.style.transform = `translate(${d.x}px,${d.y}px) scale(.8)`;
    void cas.offsetWidth;
    cas.classList.add('fly'); cas.style.opacity = '1'; cas.style.transform = '';
    setTimeout(() => cas.classList.remove('fly'), 620);
    refresh(); if (S.playing) syncSound();
    if (!gMsg.classList.contains('ok')) idleMsg();
  }
  function back(i) {
    const cas = cells[i].cas;
    cas.classList.remove('drag'); cas.classList.add('fly'); cas.style.transform = '';
    slots.forEach(s => s.classList.remove('hot'));
    setTimeout(() => cas.classList.remove('fly'), 620);
  }
  slots.forEach((s, k) => {
    const ins = s.querySelector('.sins');
    ins.tabIndex = 0; ins.setAttribute('role', 'button'); ins.setAttribute('aria-label', 'Retirar cassette');
    ins.addEventListener('click', () => eject(k));
    ins.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); eject(k); } });
  });

  // Arrastrar desde la bandeja (un clic sin arrastrar lo inserta en la primera ranura libre)
  let dr = null;
  tray.addEventListener('pointerdown', e => {
    const cas = e.target.closest('.scas'); if (!cas || cas.style.visibility === 'hidden') return;
    e.preventDefault();
    dr = { cas, i: +cas.dataset.i, sx: e.clientX, sy: e.clientY, id: e.pointerId };
    cas.classList.remove('fly'); cas.style.opacity = ''; cas.classList.add('drag');
    try { cas.setPointerCapture(e.pointerId); } catch (_) {}
  });
  tray.addEventListener('pointermove', e => {
    if (!dr || e.pointerId !== dr.id) return;
    dr.cas.style.transform = `translate(${e.clientX - dr.sx}px,${e.clientY - dr.sy}px) scale(1.04)`;
    const h = slotHit(e.clientX, e.clientY);
    slots.forEach(s => s.classList.toggle('hot', s === h));        // la ranura se ilumina si se puede insertar
  });
  const endDrag = e => {
    if (!dr || e.pointerId !== dr.id) return;
    const d = dr; dr = null;
    const moved = Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6;
    const h = slotHit(e.clientX, e.clientY);
    const k = moved ? (h ? slots.indexOf(h) : -1) : free();
    if (k >= 0) insert(d.i, k); else back(d.i);
  };
  tray.addEventListener('pointerup', endDrag); tray.addEventListener('pointercancel', endDrag);
  tray.addEventListener('keydown', e => {
    const cas = e.target.closest('.scas');
    if (cas && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = free(); if (k >= 0) insert(+cas.dataset.i, k); }
  });

  /* ===== TABLERO DE COMBINACIONES ===== */
  const gBoard = $('gBoard'), gb = $('gb'), gBlocks = $('gBlocks'), gMsg = $('gMsg'), gCnt = $('gCnt'), gLeds = $('gLeds');
  const TOOL = {}; TOOLS.forEach(T => { TOOL[T[0]] = T; });
  const pairKey = ids => ids.slice().sort().join('+');
  const COMBOS = [];                                 // las parejas del tablero, en orden
  const found = (STATE.combos = STATE.combos || new Set());   // descubiertas: se conservan mientras la página esté abierta
  const mini = () => '<div class="gb-mc"><div class="ml"></div><div class="mw"></div></div>';

  RETOS.forEach(R => {
    const blk = document.createElement('div');
    blk.className = 'gb-blk'; blk.style.setProperty('--tc', R.color); blk.style.setProperty('--d', (R.tp - 1) * .25 + 's');
    blk.innerHTML = `<div class="gb-bh"><i></i>TP 0${R.tp}<span>${R.nombre}</span><em>0/${R.parejas.length}</em></div>`;
    R.blk = blk; R.cnt = blk.querySelector('em');
    R.parejas.forEach(ids => {
      const row = document.createElement('div');
      row.className = 'gb-row'; row.style.setProperty('--ts', R.suave);
      row.innerHTML = `<i class="gb-l"></i>${mini()}<span class="gb-plus">+</span>${mini()}`;
      blk.append(row);
      COMBOS.push({ R, ids, key: pairKey(ids), row, mcs: [...row.querySelectorAll('.gb-mc')] });
    });
    gBlocks.append(blk);
  });
  gLeds.innerHTML = COMBOS.map(c => `<i style="--tc:${c.R.color}"></i>`).join('');
  const leds = [...gLeds.children];
  gCnt.textContent = '0 / ' + COMBOS.length;

  let msgT = 0, finT = 0;
  const isDone = () => COMBOS.every(c => found.has(c));
  function say(text, cls, col, keep) {
    clearTimeout(msgT);
    gMsg.className = 'gb-msg' + (cls ? ' ' + cls : '');
    gMsg.style.setProperty('--tc', col || C);
    gMsg.querySelector('span').textContent = text;
    if (!keep) msgT = setTimeout(idleMsg, 2600);
  }
  function idleMsg() {
    if (isDone()) say('¡COMBINACIONES COMPLETADAS!', 'fin', null, true);
    else say(S.deck[0] !== null && S.deck[1] !== null ? 'RETIRÁ UN CASSETTE Y PROBÁ OTRA PAREJA' : 'INSERTÁ DOS CASSETTES EN LA CONSOLA', '', null, true);
  }
  // Muestra una pareja como descubierta (con o sin animación)
  function showCombo(c, anim) {
    c.row.classList.add('ok');
    c.mcs.forEach((mc, n) => {
      const T = TOOL[c.ids[n]];
      const paint = () => {
        mc.style.setProperty('--sh', T[3]); mc.style.setProperty('--sa', T[5]);
        mc.querySelector('.ml').textContent = T[2]; mc.classList.add('on'); mc.title = T[1];
      };
      if (anim) { setTimeout(() => { mc.classList.add('flip'); setTimeout(paint, 350); setTimeout(() => mc.classList.remove('flip'), 720); }, 180 + n * 220); }
      else paint();
    });
    if (anim) { c.row.classList.remove('glow'); void c.row.offsetWidth; c.row.classList.add('glow'); }
    leds[COMBOS.indexOf(c)].classList.add('on');
    const R = c.R, n = COMBOS.filter(x => x.R === R && found.has(x)).length;
    R.cnt.textContent = n + '/' + R.parejas.length;
    R.blk.classList.toggle('done', n === R.parejas.length);
    gCnt.textContent = found.size + ' / ' + COMBOS.length;
  }
  function finale() {
    gb.classList.remove('all'); void gb.offsetWidth; gb.classList.add('all');
    say('¡COMBINACIONES COMPLETADAS!', 'fin', null, true);
  }
  // Se llama cada vez que un cassette termina de entrar en una ranura
  function checkPair() {
    if (S.deck[0] === null || S.deck[1] === null) return;
    const key = pairKey([TOOLS[S.deck[0]][0], TOOLS[S.deck[1]][0]]);
    const hits = COMBOS.filter(c => c.key === key);
    if (!hits.length) {                              // pareja incorrecta: no se registra nada
      gb.classList.remove('bad'); void gb.offsetWidth; gb.classList.add('bad');
      signal('SIN COINCIDENCIA', '#9aa0a7', false);
      say('COMBINACIÓN INCORRECTA', 'bad');
      return;
    }
    const news = hits.filter(c => !found.has(c));
    const tps = [...new Set((news.length ? news : hits).map(c => 'TP 0' + c.R.tp))].join(' Y ');
    if (!news.length) {                              // ya descubierta: el progreso no cambia
      hits.forEach(c => { c.row.classList.remove('glow'); void c.row.offsetWidth; c.row.classList.add('glow'); });
      say(tps + ' · COMBINACIÓN YA DESCUBIERTA', 'rep');
      return;
    }
    news.forEach(c => found.add(c));                 // se registra en el acto (no se pierde aunque retires el cassette)
    const col = news[0].R.color;
    signal('SEÑAL RECONOCIDA · ' + tps, col, true);  // 1) la pantalla de la consola reconoce la señal
    say('ANALIZANDO SEÑAL…', 'ok', col, true);
    setTimeout(() => {                               // 2) la fila se ilumina y los cassettes se revelan
      news.forEach((c, n) => setTimeout(() => showCombo(c, true), n * 450));
      say(tps + ' · ¡COMBINACIÓN DESCUBIERTA!', 'ok', col);
      if (isDone()) { clearTimeout(finT); finT = setTimeout(finale, 1400 + news.length * 450); }
    }, 750);
  }
  // Al volver a abrir el estudio, el tablero muestra lo ya descubierto
  COMBOS.forEach(c => { if (found.has(c)) showCombo(c, false); });
  idleMsg();

  /* ===== TEXTOS DE LA CONSOLA ===== */
  function refresh() {
    const T = toolOf(S.active);
    if (!T) { sTag.textContent = 'ESTUDIO DE SONIDO'; sName.textContent = 'Sin cassette'; sDesc.textContent = 'Arrastrá un cassette a una ranura.'; }
    else { sTag.textContent = 'DECK ' + 'AB'[S.active] + ' · HERRAMIENTA'; sName.textContent = T[1]; sDesc.textContent = CFG[T[0]].desc; }
    sSt.textContent = S.playing ? 'REPRODUCIENDO' : 'EN PAUSA';
    const nm = k => (toolOf(k) ? toolOf(k)[2] : '—');
    sSt2.textContent = `A ${nm(0)} · B ${nm(1)}`;
    sHint.textContent = S.deck[0] === null && S.deck[1] === null ? 'ARRASTRÁ UN CASSETTE A UNA RANURA' : 'CLIC EN UN CASSETTE INSERTADO PARA RETIRARLO';
  }

  /* ===== PANTALLAS: visualizaciones ===== */
  const NB = 32, sm = new Array(NB).fill(0);
  let raf = 0, last = 0, reel = 0, lvL = 0, lvR = 0, stopT = 0;
  const FONT = '"Helvetica Neue",Helvetica,Arial,sans-serif';
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  // Espectro: real (analizador) mientras suena; simulado si no hay audio, así la pantalla siempre se mueve
  function spectrum(t) {
    const real = actx && an && S.playing;
    if (real) an.getByteFrequencyData(fd);
    for (let i = 0; i < NB; i++) {
      let v;
      if (real) v = fd[Math.floor(i * 70 / NB) + 1] / 255;
      else {
        const c = Math.floor(i * 4 / NB), amp = S.ch[c] * (S.on[c] ? 1 : .04);
        v = (.5 + .5 * Math.sin(t * 2.1 + i * .55)) * (.5 + .5 * Math.sin(t * .8 + i * 1.7)) * amp * (S.playing ? 1 : .07) * (.35 + .65 * S.vol) * (S.mute ? .2 : 1);
        if (i / NB > .35 + .65 * S.tone) v *= .25;
      }
      sm[i] += (v - sm[i]) * .3;
    }
  }
  // Señal en la pantalla: una onda que se estabiliza (acierto) o que se apaga (sin coincidencia)
  let sig = null;
  function signal(label, col, good) { sig = { at: performance.now() / 1000, label, col, good }; }
  function drawSignal(t) {
    const dur = sig.good ? 2.3 : 1.3, k = (t - sig.at) / dur;
    if (k >= 1) { sig = null; return; }
    const a = k < .08 ? k / .08 : k > .78 ? (1 - k) / .22 : 1, x0 = 36, x1 = 650, N = 160;
    g.save();
    g.globalAlpha = a * .92; g.fillStyle = '#15161a'; g.fillRect(x0 - 6, 186, x1 - x0 + 12, 252);
    const noise = Math.pow(Math.max(0, 1 - k * (sig.good ? 1.9 : 1)), 1.3);
    const amp = sig.good ? 30 * Math.min(1, .3 + k * 1.6) : 22 * (1 - k);
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const x = x0 + (x1 - x0) * i / N;
      const y = 310 + Math.sin(i * .14 - t * 6) * amp + (Math.random() - .5) * 80 * noise;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.globalAlpha = a; g.strokeStyle = sig.col; g.lineWidth = 3; g.lineJoin = 'round';
    g.shadowColor = sig.col; g.shadowBlur = sig.good ? 16 : 4; g.stroke();
    g.shadowBlur = 0; g.fillStyle = sig.col; g.font = `600 15px ${FONT}`;
    g.fillText(sig.label.split('').join(String.fromCharCode(8202)), x0, 214);
    g.restore();
  }
  function drawMain(t) {
    const col = themeCol(), x0 = 36, x1 = 650, base = 430, maxH = 230, bw = (x1 - x0) / NB;
    g.fillStyle = '#15161a'; g.fillRect(0, 0, 800, 460);
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1;
    for (let y = 190; y < 440; y += 40) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
    // barras de frecuencia
    const grad = g.createLinearGradient(0, base, 0, base - maxH);
    grad.addColorStop(0, C); grad.addColorStop(.6, A); grad.addColorStop(1, M);
    g.globalAlpha = .6; g.fillStyle = grad;
    for (let i = 0; i < NB; i++) { const h = 2 + sm[i] * maxH; g.fillRect(x0 + i * bw + 1, base - h, bw - 3, h); }
    g.globalAlpha = 1;
    // onda
    const level = sm.reduce((a, b) => a + b, 0) / NB, N = 200;
    if (actx && an && S.playing) an.getByteTimeDomainData(td);
    const useReal = actx && an && S.playing;
    const line = (off, alpha, lw) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = x0 + (x1 - x0) * i / N;
        const w = useReal ? (td[Math.floor(i / N * (td.length - 1))] - 128) / 128 * 1.4
          : (Math.sin(i * .09 + t * 3 + off) * .6 + Math.sin(i * .21 - t * 2 + off) * .4) * (S.playing ? (.25 + level * 3) * (S.mute ? .25 : 1) : .06);
        const y = 310 + lim(w, -1, 1) * 70;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke();
    };
    g.shadowColor = col; g.shadowBlur = 6 + S.fx * 22;
    line(0, .95, 3);
    if (S.fx > .3) line(1.2, .3 * S.fx + .1, 3);       // la intensidad suma una estela
    g.shadowBlur = 0; g.globalAlpha = 1;
    // niveles de volumen (laterales)
    const h = Math.floor(NB / 2);
    let a = 0, b = 0; for (let i = 0; i < h; i++) { a += sm[i]; b += sm[i + h]; }
    lvL += (lim(a / h * 1.6, 0, 1) - lvL) * .4; lvR += (lim(b / h * 2.4, 0, 1) - lvR) * .4;
    sL.style.setProperty('--h', (lvL * 100).toFixed(1) + '%'); sR.style.setProperty('--h', (lvR * 100).toFixed(1) + '%');
    if (sig) drawSignal(t);
  }
  function drawDecks(dt) {
    g2.fillStyle = '#15161a'; g2.fillRect(0, 0, 380, 220);
    reel += dt * (S.playing ? 3.2 : 0);
    for (let k = 0; k < 2; k++) {
      const x0 = k * 190, T = toolOf(k), on = !!T;
      g2.fillStyle = '#8a8f98'; g2.font = `600 10px ${FONT}`; g2.fillText('DECK ' + 'AB'[k], x0 + 16, 24);
      rr(g2, x0 + 16, 34, 158, 104, 8); g2.fillStyle = on ? T[3] : '#23252b'; g2.fill();
      if (on && (T[3] === K)) { g2.strokeStyle = '#3d4048'; g2.lineWidth = 1.5; g2.stroke(); }
      rr(g2, x0 + 30, 44, 130, 36, 4); g2.fillStyle = on ? '#fff' : '#2d3036'; g2.fill();
      if (on) { g2.fillStyle = K; g2.font = `700 12px ${FONT}`; g2.fillText(T[2], x0 + 38, 67); }
      rr(g2, x0 + 50, 90, 90, 34, 17); g2.fillStyle = '#0e0f12'; g2.fill();
      [x0 + 68, x0 + 122].forEach(cx => {
        g2.beginPath(); g2.arc(cx, 107, 12, 0, 6.283); g2.fillStyle = on ? '#fff' : '#3a3d44'; g2.fill();
        g2.strokeStyle = '#0e0f12'; g2.lineWidth = 2;
        for (let s = 0; s < 3; s++) { const an_ = reel + s * 2.094; g2.beginPath(); g2.moveTo(cx, 107); g2.lineTo(cx + Math.cos(an_) * 10, 107 + Math.sin(an_) * 10); g2.stroke(); }
      });
      rr(g2, x0 + 16, 168, 158, 8, 4); g2.fillStyle = '#2a2c33'; g2.fill();
      const lv = on && S.playing ? lim((lvL + lvR) / 2, 0, 1) : 0;
      if (lv > .01) { rr(g2, x0 + 16, 168, 158 * lv, 8, 4); g2.fillStyle = on ? (T[3] === K || T[3] === W ? T[5] : T[3]) : C; g2.fill(); }
    }
  }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const t = now / 1000;
    spectrum(t); drawMain(t); drawDecks(dt);
    raf = requestAnimationFrame(loop);
  }

  /* ===== COMPOSICIÓN Y NAVEGACIÓN ===== */
  function layout() {
    const w = innerWidth, h = innerHeight, narrow = w <= 900 || w / h <= 1, trayW = narrow ? 0 : 170;
    const boardW = narrow ? 0 : Math.round(Math.min(310, Math.max(240, w * .215)));   // columna del tablero (derecha)
    const avW = w - trayW - boardW;
    const ss = narrow ? Math.min(w * .94 / 900, h * .4 / 540) : Math.min(avW * .94 / 900, h * .74 / 540);
    desk.style.setProperty('--ss', ss.toFixed(4));
    desk.style.setProperty('--sx', (trayW + avW / 2) + 'px');
    desk.style.top = narrow ? '29%' : '52%';
    // Tablero: se escala para entrar entero en su lugar
    gBoard.classList.toggle('row', narrow);
    gb.style.setProperty('--gs', 1);
    const nw = gb.offsetWidth, nh = gb.offsetHeight;
    if (narrow) {
      gBoard.style.width = '';
      const top = h * .29 + 540 * ss * .5 + 14, bottom = tray.getBoundingClientRect().top - 12;
      const gs = Math.min(1, (w - 16) / nw, Math.max(60, bottom - top) / nh);
      gBoard.style.top = top + 'px';
      gb.style.setProperty('--gs', gs.toFixed(4));
    } else {
      gBoard.style.top = '';
      gBoard.style.width = boardW - 24 + 'px';
      const gs = Math.min(1, (boardW - 34) / nw, (h - 72 - 64) / nh);
      gb.style.setProperty('--gs', gs.toFixed(4));
    }
  }
  function open(from) {
    if (STATE.studioOpen) return;
    STATE.studioOpen = true;
    const r = from.getBoundingClientRect();
    studio.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); studio.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    layout(); refresh(); uiPlay();
    studio.setAttribute('aria-hidden', 'false'); vp.inert = true; zoomBox.inert = true;
    void studio.offsetWidth; studio.classList.add('on');
    clearTimeout(stopT); cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
    setTimeout(() => { if (STATE.studioOpen) sBack.focus({ preventScroll: true }); }, 450);
  }
  function close() {
    if (!STATE.studioOpen) return;
    if (dr) { back(dr.i); dr = null; }
    if (S.playing) { S.playing = false; uiPlay(); syncSound(); }   // al salir, se detiene el sonido
    STATE.studioOpen = false; studio.classList.remove('on'); studio.setAttribute('aria-hidden', 'true');
    vp.inert = false; zoomBox.inert = false;
    if (document.activeElement && studio.contains(document.activeElement)) document.activeElement.blur();
    clearTimeout(stopT); stopT = setTimeout(() => cancelAnimationFrame(raf), 1000);
  }
  studio.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  window.addEventListener('keydown', e => { if (STATE.studioOpen && e.key === 'Escape') close(); });
  window.addEventListener('resize', () => { if (STATE.studioOpen) layout(); });

  window.ARCHIVO_STUDIO = { open, close };   // lo usa la parte 1 (doble clic en los auriculares)
})();
