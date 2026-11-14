// Banco docente CEPROSS: comunicación e investigación de enfermedades profesionales.
const COPEN =
  "Abrir o completar el parte electrónico de enfermedad profesional";
const CREQ = "Requerir o aportar la información laboral y de exposición";
const CSUS = "Comunicar la sospecha para su estudio y calificación";
const CFIX = "Corregir la incoherencia antes de confirmar el parte";
const CCLOSE = "Comunicar la finalización del proceso";
const CINV = "Investigar el caso y revisar las medidas preventivas";
const cActions = [COPEN, CREQ, CSUS, CFIX, CCLOSE, CINV];
const cActors = [
  "Entidad gestora o mutua que cubre las contingencias profesionales",
  "Empresa o persona trabajadora autónoma con cobertura profesional",
  "Facultativo del Sistema Nacional de Salud",
  "Personal facultativo del servicio de prevención",
  "Servicio médico de empresa colaboradora",
  "Empresa y servicio de prevención, coordinadamente",
];
const cTerms = [
  "Comunicación inicial: 10 días hábiles desde el diagnóstico",
  "Datos completos: 5 días hábiles desde la comunicación inicial",
  "Finalización: 5 días hábiles desde el hecho que la motiva",
  "Servicio médico de empresa colaboradora: 3 días hábiles desde el diagnóstico",
  "Sin plazo de parte todavía: comunicar la sospecha por el cauce competente",
  "Actuar sin demora y documentar la investigación preventiva",
];
const cChannels = [
  "CEPROSS · parte electrónico de enfermedad profesional",
  "Comunicación a la entidad gestora o mutua para completar CEPROSS",
  "Organismo competente de la comunidad autónoma y entidad gestora",
  "PANOTRATSS · patología no traumática causada o agravada por el trabajo",
  "Investigación preventiva del puesto y de la exposición",
  "Corrección del registro CEPROSS existente",
];

const ceprossSpecs = [
  [
    "Quién transmite el parte",
    "Una empresa pretende abrir directamente un parte CEPROSS tras conocer el diagnóstico de una trabajadora.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "La entidad gestora o mutua elabora y transmite; la empresa facilita los datos requeridos.",
  ],
  [
    "Información que debe aportar la empresa",
    "La mutua solicita a la empresa datos del puesto, actividad y exposición para completar un parte ya iniciado.",
    CREQ,
    cActors[1],
    cTerms[1],
    cChannels[1],
    "Puesto, tareas, agente, tiempo de exposición y datos laborales solicitados.",
  ],
  [
    "Comunicación inicial",
    "La mutua confirma hoy un diagnóstico incluido en el cuadro de enfermedades profesionales.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "La comunicación inicial se realiza dentro de los diez días hábiles siguientes al diagnóstico.",
  ],
  [
    "Parte completamente cumplimentado",
    "El parte inicial ya se comunicó y faltan datos laborales que obran en poder de la empresa.",
    CREQ,
    cActors[1],
    cTerms[1],
    cChannels[1],
    "La totalidad de los datos se transmite en los cinco días hábiles siguientes a la comunicación inicial.",
  ],
  [
    "Finalización del proceso",
    "La entidad responsable recibe el alta por curación que pone fin al proceso profesional.",
    CCLOSE,
    cActors[0],
    cTerms[2],
    cChannels[0],
    "La finalización se comunica dentro de los cinco días hábiles siguientes al alta.",
  ],
  [
    "Diagnóstico en empresa colaboradora",
    "El servicio médico de una empresa colaboradora diagnostica una enfermedad profesional de su plantilla.",
    CSUS,
    cActors[4],
    cTerms[3],
    cChannels[1],
    "El diagnóstico se traslada a la entidad gestora o mutua en tres días hábiles.",
  ],
  [
    "Sospecha detectada en atención primaria",
    "Una médica del Sistema Nacional de Salud sospecha que una dermatitis incluida en el anexo I tiene origen profesional.",
    CSUS,
    cActors[2],
    cTerms[4],
    cChannels[2],
    "Debe comunicar la posible enfermedad profesional por el cauce autonómico a la entidad gestora y, en su caso, a la colaboradora.",
  ],
  [
    "Sospecha del servicio de prevención",
    "La vigilancia de la salud detecta síntomas compatibles con una enfermedad del anexo II.",
    CSUS,
    cActors[3],
    cTerms[4],
    cChannels[2],
    "La sospecha se comunica; no se convierte automáticamente en un parte confirmado.",
  ],
  [
    "Solo por vía electrónica",
    "La entidad prepara un formulario en papel como único medio de transmisión del parte.",
    CFIX,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "La elaboración y transmisión del parte se realiza electrónicamente mediante CEPROSS.",
  ],
  [
    "Parte con baja y parte sin baja",
    "Existe diagnóstico profesional, pero la persona continúa trabajando sin incapacidad temporal.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "La ausencia de baja médica no impide comunicar el parte de enfermedad profesional.",
  ],
  [
    "Grupo 1: agente químico",
    "Una limpiadora presenta dermatitis atribuida a un agente químico y actividad incluidos en el cuadro.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 1 · Enfermedades causadas por agentes químicos.",
  ],
  [
    "Grupo 2: agente físico",
    "Una trabajadora con movimientos repetitivos presenta una patología incluida para el agente y actividad descritos.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 2 · Enfermedades causadas por agentes físicos.",
  ],
  [
    "Grupo 3: agente biológico",
    "Personal sanitario contrae una enfermedad incluida tras una exposición biológica laboral acreditada.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 3 · Enfermedades causadas por agentes biológicos.",
  ],
  [
    "Grupo 4: inhalación",
    "Un trabajador expuesto a polvo desarrolla una enfermedad respiratoria incluida en el cuadro.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 4 · Enfermedades causadas por inhalación de sustancias y agentes no comprendidos en otros apartados.",
  ],
  [
    "Grupo 5: piel",
    "Una lesión cutánea se relaciona con sustancias presentes de forma habitual en el puesto y encaja en el cuadro.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 5 · Enfermedades de la piel causadas por sustancias y agentes no comprendidos en otros apartados.",
  ],
  [
    "Grupo 6: carcinógeno",
    "Tras una larga latencia se diagnostica una neoplasia vinculada a un agente carcinógeno del cuadro.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Grupo 6 · Enfermedades causadas por agentes carcinógenos.",
  ],
  [
    "Agente correcto, actividad incorrecta",
    "La patología y el agente aparecen en el cuadro, pero la actividad seleccionada no coincide con las tareas efectivamente realizadas.",
    CFIX,
    cActors[0],
    cTerms[1],
    cChannels[5],
    "Corregir la actividad y documentar las tareas reales antes de confirmar la codificación.",
  ],
  [
    "CNAE no sustituye al puesto",
    "El borrador usa solo el CNAE de la empresa para acreditar la exposición individual.",
    CFIX,
    cActors[0],
    cTerms[1],
    cChannels[5],
    "Deben constar el puesto, las tareas y la exposición individual; el CNAE no basta por sí solo.",
  ],
  [
    "Empresa anterior causante de la exposición",
    "La enfermedad se manifiesta en la empresa actual, pero la exposición relevante ocurrió durante años en una empresa anterior.",
    CREQ,
    cActors[1],
    cTerms[1],
    cChannels[1],
    "Recoger antecedentes laborales y empresa o puestos donde tuvo lugar la exposición relevante.",
  ],
  [
    "Persona ya jubilada",
    "Una persona jubilada recibe un diagnóstico de enfermedad profesional de larga latencia.",
    CSUS,
    cActors[2],
    cTerms[4],
    cChannels[2],
    "La situación de jubilación no excluye estudiar el origen profesional ni reconstruir la exposición previa.",
  ],
  [
    "Persona autónoma con cobertura profesional",
    "Una autónoma con cobertura de contingencias profesionales recibe de su mutua una solicitud de datos.",
    CREQ,
    cActors[1],
    cTerms[1],
    cChannels[1],
    "La persona autónoma debe facilitar la información que obre en su poder para elaborar el parte.",
  ],
  [
    "Falta de respuesta empresarial",
    "La empresa no entrega dentro del plazo la información requerida para completar el parte.",
    COPEN,
    cActors[0],
    cTerms[1],
    cChannels[0],
    "El parte sigue tramitándose y el incumplimiento se pone en conocimiento de la autoridad competente.",
  ],
  [
    "Duplicidad del proceso",
    "Dos unidades intentan abrir sendos partes para el mismo diagnóstico, persona y proceso.",
    CFIX,
    cActors[0],
    cTerms[1],
    cChannels[5],
    "Comprobar el proceso existente y corregirlo; no duplicar el parte.",
  ],
  [
    "CEPROSS o PANOTRATSS",
    "La dolencia está causada por el trabajo, pero tras el estudio no encaja como enfermedad profesional del cuadro.",
    CFIX,
    cActors[0],
    cTerms[4],
    cChannels[3],
    "Valorar PANOTRATSS cuando proceda como patología no traumática causada o agravada por el trabajo.",
  ],
  [
    "Anexo II: sospecha y futura inclusión",
    "Se detecta una enfermedad del anexo II cuyo origen profesional se sospecha.",
    CSUS,
    cActors[3],
    cTerms[4],
    cChannels[2],
    "El anexo II activa la comunicación de sospecha; no equivale a inclusión automática en el anexo I.",
  ],
  [
    "Proceso sin incapacidad temporal",
    "La mutua pretende cerrar sin comunicar un caso porque nunca existió baja laboral.",
    CFIX,
    cActors[0],
    cTerms[0],
    cChannels[5],
    "CEPROSS registra procesos con baja y sin baja; debe mantenerse la trazabilidad del caso.",
  ],
  [
    "Alta con propuesta de cambio de trabajo",
    "El proceso termina con alta y propuesta de cambio de puesto para evitar una nueva exposición.",
    CCLOSE,
    cActors[0],
    cTerms[2],
    cChannels[0],
    "Registrar la causa de cierre y coordinar la adaptación preventiva del puesto.",
  ],
  [
    "Propuesta de incapacidad permanente",
    "El proceso profesional finaliza con propuesta de incapacidad permanente.",
    CCLOSE,
    cActors[0],
    cTerms[2],
    cChannels[0],
    "Comunicar la finalización con su causa, sin presentar la propuesta como resolución definitiva.",
  ],
  [
    "Fallecimiento",
    "La entidad conoce el fallecimiento relacionado con el proceso profesional abierto.",
    CCLOSE,
    cActors[0],
    cTerms[2],
    cChannels[0],
    "Comunicar la finalización por fallecimiento dentro del plazo y conservar la coherencia del proceso.",
  ],
  [
    "Investigación del puesto",
    "Tras comunicar el parte, la empresa considera terminado el trabajo preventivo.",
    CINV,
    cActors[5],
    cTerms[5],
    cChannels[4],
    "Investigar causas, exposición y medidas para evitar nuevos casos; el parte no sustituye la prevención.",
  ],
  [
    "Varios casos semejantes",
    "Aparecen tres casos del mismo grupo profesional en una empresa durante un período corto.",
    CINV,
    cActors[5],
    cTerms[5],
    cChannels[4],
    "Analizar el posible agregado, revisar la evaluación y activar medidas preventivas colectivas.",
  ],
  [
    "Incoherencia entre agente y diagnóstico",
    "CEPROSS avisa de que el agente seleccionado no es coherente con el diagnóstico codificado.",
    CFIX,
    cActors[0],
    cTerms[1],
    cChannels[5],
    "Contrastar cuadro, diagnóstico, agente y actividad; modificar o confirmar solo con fundamento documentado.",
  ],
  [
    "Subcontrata y centro ajeno",
    "La persona pertenece a una subcontrata, pero la exposición se produjo en el centro de la principal.",
    CINV,
    cActors[5],
    cTerms[5],
    cChannels[4],
    "Recoger empresa empleadora, centro, tareas y exposición, y coordinar la investigación preventiva entre empresas.",
  ],
  [
    "Exposición múltiple y larga latencia",
    "Una trabajadora ha ocupado varios puestos con distintos agentes durante veinte años.",
    CREQ,
    cActors[1],
    cTerms[1],
    cChannels[1],
    "Construir una historia laboral cronológica con puestos, agentes, intensidad y duración de las exposiciones.",
  ],
  [
    "Síntesis completa CEPROSS",
    "La mutua confirma el diagnóstico, abre el parte, requiere datos a la empresa, corrige una incoherencia y posteriormente recibe el alta.",
    COPEN,
    cActors[0],
    cTerms[0],
    cChannels[0],
    "Abrir en diez días, completar en cinco, corregir coherencias e informar del cierre en los cinco días siguientes al alta.",
  ],
];

const cSelect = (id, label, value, options, feedback) => ({
  id,
  label,
  value,
  type: "select",
  options,
  feedback,
});

function ceprossLegal(s, n) {
  const refs = [
    {
      kind: "Norma",
      label: "Real Decreto 1299/2006 · Cuadro de enfermedades profesionales",
      article: "Artículos 3 a 5 y anexos I y II",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-22169",
      rule: "La calificación corresponde a la entidad gestora; la entidad gestora o colaboradora que cubre la contingencia elabora y tramita el parte. Los facultativos del SNS y de los servicios de prevención comunican las enfermedades incluidas o sospechadas por el cauce previsto.",
    },
    {
      kind: "Norma",
      label: "Orden TAS/1/2007 · Parte de enfermedad profesional",
      article: "Artículos 1 a 6 y anexo",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-186",
      rule: "El parte es electrónico mediante CEPROSS. La comunicación inicial se realiza en diez días hábiles, los datos completos en los cinco siguientes y la finalización en cinco días desde el hecho que la motiva.",
    },
    {
      kind: "Guía oficial",
      label: "INSST · Directrices para investigar enfermedades profesionales",
      article: "Marco normativo y metodología 2025",
      url: "https://www.insst.es/documentacion/material-tecnico/documentos-tecnicos/directrices-para-la-investigacion-de-casos-de-enfermedades-profesionales-2025",
      rule: "La investigación reconstruye la exposición, identifica causas y orienta medidas preventivas; no se agota con la notificación del parte.",
    },
  ];
  if ([11, 12, 13, 14, 15, 16, 17, 18, 25, 32].includes(n))
    refs.push({
      kind: "Norma",
      label: "Real Decreto 1299/2006 · Clasificación",
      article: "Anexos I y II",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-22169#anI",
      rule: "La codificación exige relacionar enfermedad, agente y actividad; el anexo II recoge enfermedades cuyo origen profesional se sospecha y cuya inclusión futura se contempla.",
    });
  if (n === 24)
    refs.push({
      kind: "Información oficial",
      label: "Seguridad Social · CEPROSS y PANOTRATSS",
      article: "Observatorio de contingencias profesionales",
      url: "https://www.seg-social.es/wps/portal/wss/internet/EstadisticasPresupuestosEstudios/Estadisticas/EST231/2052",
      rule: "CEPROSS registra enfermedades profesionales del cuadro y PANOTRATSS completa la información sobre patologías no traumáticas causadas o agravadas por el trabajo.",
    });
  return {
    references: refs,
    application: `La actuación adecuada es «${s[2]}». Sujeto principal: ${s[3]}. Pauta: ${s[4]}. Resultado: ${s[6]}`,
    judgments: [],
    reviewed: "13/11/2026",
  };
}

const ceprossCases = ceprossSpecs.map((s, i) => {
  const n = i + 1;
  const level =
    n <= 10
      ? "Inicial"
      : n <= 20
        ? "Intermedio"
        : n <= 30
          ? "Avanzado"
          : "Síntesis";
  const alternatives = [
    ...new Set([
      s[6],
      ceprossSpecs[(i + 1) % ceprossSpecs.length][6],
      ceprossSpecs[(i + 2) % ceprossSpecs.length][6],
      "Cerrar el expediente sin conservar información sobre la exposición",
    ]),
  ];
  const rotation = n % alternatives.length;
  const outcomes = [
    ...alternatives.slice(rotation),
    ...alternatives.slice(0, rotation),
  ];
  return {
    id: `cepross-${String(n).padStart(2, "0")}`,
    group: "cepross",
    order: n,
    title: s[0],
    desc: s[1],
    level,
    time:
      n <= 10 ? "12 min" : n <= 20 ? "16 min" : n <= 30 ? "20 min" : "25 min",
    route: "CEPROSS · Enfermedades profesionales",
    story: s[1],
    evidence: [
      {
        label: "Referencia docente",
        value: `CEPROSS-${String(n).padStart(2, "0")}`,
      },
      {
        label: "Estado del caso",
        value:
          n % 4 === 0
            ? "Incidencia o sospecha pendiente"
            : "Expediente profesional simulado",
      },
      {
        label: "Objetivo",
        value:
          "Ordena la comunicación, identifica al sujeto y preserva la trazabilidad preventiva.",
      },
    ],
    fields: [
      cSelect(
        "actuacion",
        "Actuación que corresponde",
        s[2],
        cActions,
        "Distingue diagnóstico, sospecha, parte, corrección, cierre e investigación preventiva.",
      ),
      cSelect(
        "sujeto",
        "Sujeto que debe actuar",
        s[3],
        cActors,
        "La empresa aporta información, pero la entidad gestora o mutua elabora y transmite el parte.",
      ),
      cSelect(
        "plazo",
        "Plazo o pauta temporal",
        s[4],
        cTerms,
        "No confundas los diez días de comunicación inicial, los cinco para completar o cerrar y los tres de la empresa colaboradora.",
      ),
      cSelect(
        "canal",
        "Registro o cauce adecuado",
        s[5],
        cChannels,
        "CEPROSS, PANOTRATSS, la comunicación de sospecha y la investigación preventiva cumplen funciones distintas.",
      ),
      cSelect(
        "resultado",
        "Dato o resultado decisivo",
        s[6],
        outcomes,
        "Relaciona el diagnóstico con agente, actividad, exposición y fase exacta del procedimiento.",
      ),
    ],
    act: "Comunicación de enfermedad profesional",
    why: `Corresponde ${s[2]} a cargo de ${s[3]}.`,
    incident:
      "Selecciona la actuación, el sujeto responsable, el plazo, el cauce y el resultado que debe quedar documentado. La práctica no transmite datos a CEPROSS.",
    sources: [
      {
        label: "RD 1299/2006",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-22169",
      },
      {
        label: "Orden TAS/1/2007",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-2007-186",
      },
      {
        label: "Directrices INSST 2025",
        url: "https://www.insst.es/documentacion/material-tecnico/documentos-tecnicos/directrices-para-la-investigacion-de-casos-de-enfermedades-profesionales-2025",
      },
    ],
    reflection: n >= 21,
    legal: ceprossLegal(s, n),
  };
});

groups.cepross = "CEPROSS · Enfermedades profesionales";
cases.push(...ceprossCases);
