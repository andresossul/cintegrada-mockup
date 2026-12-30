/* Todo el contenido editable del diagnóstico vive aquí. */
const DIAG = {
  // Quien acompaña y responde. POR CONFIRMAR con el equipo.
  consultor: { nombre: 'Fernando Pablos', corto: 'Fernando', cargo: 'Consultor y coach senior en liderazgo y gestión del cambio', foto: 'assets/equipo/fernando-pablos.jpg' },

  // Primera pregunta: se muestra en el cierre de la página y al abrir el diagnóstico
  primera: '¿Qué te gustaría mejorar primero?',

  // nucleo: suma 2 puntos (Formación, Consultoría y Coaching son las tres líneas del manual)
  areas: {
    habilidades: {
      txt: 'Las habilidades de los equipos', servicio: 'Programas de Formación', nucleo: true,
      desc: 'Experiencias de aprendizaje a la medida de los desafíos de cada equipo.',
      pregunta: '¿Qué está frenando a tus equipos?',
      frenos: [
        { id: 'cursos_sin_efecto', txt: 'Hacemos cursos y poco cambia después', m: 2,
          causas: ['Los cursos terminan en la sala y nadie acompaña la vuelta al puesto.', 'Los contenidos se eligen por catálogo, sin partir de situaciones reales del trabajo.'],
          accion: 'Elige un solo equipo y una conducta que quieras ver distinta. Acuerda con su jefatura una práctica semanal de 15 minutos y revisen juntos qué cambió.' },
        { id: 'sin_prioridad', txt: 'No sabemos qué habilidades priorizar', m: 1,
          causas: ['Las necesidades de formación se levantan por área y nadie las cruza con la estrategia.', 'Falta una definición compartida de qué significa hacer bien cada rol.'],
          accion: 'Reúne a tres jefaturas y pregúntales qué error se repite más en su equipo. Ordena las respuestas por impacto y quédate con dos habilidades para partir.' },
        { id: 'sin_tiempo', txt: 'La operación no deja tiempo para aprender', m: 2,
          causas: ['La formación compite con la operación porque se programa aparte de ella.', 'Las jefaturas ven el aprendizaje como horas perdidas y lo postergan.'],
          accion: 'Toma una reunión que ya existe y dedica sus primeros 10 minutos a revisar un caso real de la semana. Mantén el formato cuatro semanas antes de sumar algo nuevo.' },
        { id: 'tecnologia', txt: 'Llegó tecnología nueva y cuesta adoptarla', m: 3,
          causas: ['Se capacitó en la herramienta y quedó sin explicar qué trabajo reemplaza.', 'Quienes ya la dominan carecen de un espacio para enseñar al resto.'],
          accion: 'Identifica a dos personas que ya usan bien la herramienta y pídeles mostrar una tarea completa frente a sus pares. Define desde qué fecha esa tarea se hace solo así.' }
      ]
    },
    liderazgo: {
      txt: 'El liderazgo de las jefaturas', servicio: 'Coaching Ejecutivo y Desarrollo de Líderes', nucleo: true,
      desc: 'Acompañamiento a líderes para convertir sus desafíos en nuevas conductas.',
      pregunta: '¿Qué está frenando a tus líderes?',
      frenos: [
        { id: 'ascenso_tecnico', txt: 'Ascendieron por lo técnico y les cuesta dirigir', m: 2,
          causas: ['El ascenso premió el dominio técnico y llegó sin preparación para dirigir.', 'Siguen resolviendo ellos mismos, porque ahí se sienten seguros.'],
          accion: 'Pide a cada jefatura nueva que liste lo que hizo esta semana y marque qué pudo delegar. Elijan una tarea, traspásenla completa y conversen el resultado cada viernes.' },
        { id: 'conversaciones', txt: 'Evitan las conversaciones difíciles', m: 2,
          causas: ['Dar retroalimentación se asocia a conflicto y se posterga hasta que explota.', 'Faltan ejemplos: a tus líderes tampoco les hablan claro desde arriba.'],
          accion: 'Que cada líder escriba la conversación que está evitando: hecho, efecto y pedido, en tres frases. Ensáyenla de a dos y agéndenla antes de dos semanas.' },
        { id: 'todo_escala', txt: 'Todo termina escalando a gerencia', m: 1,
          causas: ['Los límites de decisión de cada jefatura no están escritos en ninguna parte.', 'Cuando alguien decidió y se equivocó, la decisión volvió a gerencia.'],
          accion: 'Anota durante dos semanas cada decisión que sube a gerencia. Elige las cinco más repetidas y define por escrito quién las toma desde ahora.' },
        { id: 'sin_modelo', txt: 'Cada líder dirige a su manera', m: 3,
          causas: ['Hay buenos líderes, pero lo que hacen bien no se ha conversado ni compartido.', 'Las personas reciben señales distintas según a quién le reporten.'],
          accion: 'Junta a tus líderes 90 minutos y acuerden tres prácticas comunes: cómo se parte la semana, cómo se da retroalimentación y cómo se reconoce un buen trabajo.' }
      ]
    },
    cultura: {
      txt: 'La cultura y el clima', servicio: 'Consultoría Organizacional', nucleo: true,
      desc: 'Diagnóstico y soluciones que conectan estrategia, personas y cultura.',
      pregunta: '¿Qué está frenando el cambio?',
      frenos: [
        { id: 'clima_sin_accion', txt: 'Medimos el clima y no pasa nada después', m: 3,
          causas: ['Los resultados se presentan a gerencia y no vuelven a quienes respondieron.', 'Los planes de acción son tantos que ninguno tiene dueño.'],
          accion: 'Elige un solo resultado de la última medición, compártelo con el equipo que lo respondió y acuerden una medida con responsable y fecha.' },
        { id: 'cambio_sin_adopcion', txt: 'El cambio se anunció, pero no prendió', m: 2,
          causas: ['Las personas conocen el anuncio y desconocen qué cambia en su propio trabajo.', 'Las jefaturas intermedias se enteraron junto con todos y no pudieron explicarlo.'],
          accion: 'Reúne a las jefaturas intermedias antes de comunicar algo más. Que cada una responda por escrito: qué deja de hacer mi equipo, qué empieza a hacer y desde cuándo.' },
        { id: 'silos', txt: 'Las áreas trabajan cada una por su lado', m: 2,
          causas: ['Cada área cumple sus propias metas y nadie responde por el resultado completo.', 'Las coordinaciones dependen de relaciones personales más que de acuerdos.'],
          accion: 'Toma un proceso que cruce dos áreas con roces. Siéntalas a dibujarlo en una hoja, marquen dónde se cae y prueben un acuerdo de entrega por cuatro semanas.' },
        { id: 'rotacion', txt: 'Se está yendo gente buena', m: 1,
          causas: ['Las razones de salida se conocen tarde, cuando la persona ya decidió.', 'Quienes se quedan no ven con claridad qué viene para ellos.'],
          accion: 'Conversa con cinco personas clave que siguen en la empresa. Pregunta qué las haría quedarse y qué las haría irse, y resuelve primero lo que se repita.' }
      ]
    },
    organizacion: {
      txt: 'La forma de organizarnos', servicio: 'Desarrollo Organizacional', nucleo: false,
      desc: 'Estructuras, procesos y capacidades para mejorar el desempeño.',
      pregunta: '¿Qué está frenando la organización?',
      frenos: [
        { id: 'roles', txt: 'Los roles no están claros', m: 1,
          causas: ['Los cargos se fueron armando alrededor de personas y quedaron tareas sin dueño.', 'Dos áreas responden por lo mismo y cada una espera a la otra.'],
          accion: 'Lista las diez tareas que más se discuten y asigna a cada una un solo responsable. Publica la lista y revísala con las jefaturas en 30 días.' },
        { id: 'estrategia', txt: 'La estrategia no baja al día a día', m: 2,
          causas: ['La estrategia está escrita en lenguaje de directorio y cada área la interpreta.', 'Las reuniones semanales revisan urgencias y rara vez las prioridades del año.'],
          accion: 'Escribe las tres prioridades del año en una frase cada una. Pide a cada área que diga qué hará este mes por ellas y qué dejará de hacer.' },
        { id: 'procesos', txt: 'Crecimos y los procesos quedaron chicos', m: 2,
          causas: ['Se sigue trabajando con acuerdos de palabra que funcionaban con menos personas.', 'El conocimiento crítico está en pocas cabezas y ahí se arma el cuello de botella.'],
          accion: 'Elige el proceso que más reclamos genera y síguelo de principio a fin con quienes lo hacen. Eliminen un paso y dejen escrito el resto en una página.' },
        { id: 'desempeno', txt: 'Las evaluaciones de desempeño no ayudan', m: 3,
          causas: ['La evaluación llega una vez al año y sorprende a quien la recibe.', 'Se evalúan rasgos generales en vez de resultados y conductas observables.'],
          accion: 'Prueba con un equipo una conversación mensual de 20 minutos con tres preguntas: qué resultó, qué costó y qué necesitas de mí. Úsala como base de la próxima evaluación.' }
      ]
    }
  },

  personas: [
    { id: '1-10', txt: '1 a 10', pts: 0, causa: 'Con un equipo chico, casi todo depende del tiempo de una o dos personas.' },
    { id: '11-50', txt: '11 a 50', pts: 1, causa: 'Entre 11 y 50 personas, lo que antes se resolvía conversando empieza a necesitar acuerdos.' },
    { id: '51-200', txt: '51 a 200', pts: 2, causa: 'Entre 51 y 200 personas, el resultado depende de jefaturas intermedias con poco apoyo.' },
    { id: '200+', txt: 'Más de 200', pts: 3, causa: 'Con más de 200 personas, el mensaje pasa por varios niveles y llega distinto a cada equipo.' }
  ],
  roles: [
    { id: 'gerencia_general', txt: 'Dueño o gerente general', pts: 3, como: 'Desde tu rol, lo que más ayuda es que abras tú la primera reunión.' },
    { id: 'gerencia_area', txt: 'Gerente de área', pts: 2, como: 'Parte por tu propia área y lleva el resultado al resto de la gerencia.' },
    { id: 'jefatura', txt: 'Jefatura', pts: 1, como: 'Pruébalo con tu equipo y cuéntale a tu gerencia qué observaste.' },
    { id: 'otro', txt: 'Otro', pts: 0, como: 'Busca a una jefatura que quiera probarlo contigo.' }
  ],
  plazos: [
    { id: 'mes', txt: 'Este mes', pts: 2, margen: 0 },
    { id: 'trimestre', txt: 'Este trimestre', pts: 1, margen: 0 },
    { id: 'ano', txt: 'Este año', pts: 0, margen: 1 },
    { id: 'explorando', txt: 'Estoy explorando', pts: 0, margen: 1 }
  ],

  // Madurez = la del freno elegido (1 a 3) + 1 si hay margen de tiempo para prepararse.
  niveles: [
    { n: 1, nombre: 'Por ordenar', frase: 'Hay que elegir un primer frente y ponerle dueño.' },
    { n: 2, nombre: 'En marcha', frase: 'Hay intentos en curso que necesitan continuidad.' },
    { n: 3, nombre: 'Con base', frase: 'La base existe y falta que se note en el día a día.' },
    { n: 4, nombre: 'Por afinar', frase: 'Tienes base y tiempo para preparar bien el paso que sigue.' }
  ],

  // Región: no suma puntaje. "otras" va de norte a sur, sin la Metropolitana.
  regiones: [
    { id: 'rm', txt: 'Región Metropolitana' },
    { id: 'otra', txt: 'Otra región' },
    { id: 'fuera', txt: 'Fuera de Chile' }
  ],
  otras: ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Libertador General Bernardo O’Higgins', 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén del General Carlos Ibáñez del Campo', 'Magallanes y de la Antártica Chilena'],

  canales: [
    { id: 'correo', txt: 'Por correo', verbo: 'te escribe a' },
    { id: 'whatsapp', txt: 'Por WhatsApp', verbo: 'te escribe por WhatsApp al' },
    { id: 'llamada', txt: 'Con una llamada', verbo: 'te llama al' }
  ]
};
