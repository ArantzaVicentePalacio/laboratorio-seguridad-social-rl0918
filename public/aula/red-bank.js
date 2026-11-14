// Banco docente RED/SILTRA: gestión empresarial de IT. Casos fechados para 2027.
const RDE = "Transmitir datos económicos de la baja (acción DE)";
const RFIE = "Consultar la comunicación del INSS en FIE/FIER";
const RNONE = "No remitir un nuevo parte empresarial";
const RFULL = "Transmitir el parte completo por supuesto empresarial especial";
const RFIX = "Corregir la incidencia y reenviar el mensaje";
const REXEMPT =
  "Comprobar el canal alternativo; no existe obligación de incorporación a RED";
const rActions = [RDE, RFIE, RNONE, RFULL, RFIX, REXEMPT];
const rChannels = [
  "FDI mediante SILTRA o servicio IT Online",
  "FIE recibido mediante SILTRA",
  "FIER en RED Online",
  "Carta, SMS, Sede o Importass",
  "Sin nueva transmisión empresarial",
  "FDI completo / INCAWEB",
];
const R3 =
  "Inmediato y, como máximo, 3 días hábiles desde la recepción de la baja";
const rTerms = [
  R3,
  "Sin nuevo plazo empresarial para confirmación o alta",
  "Antes de enviar: debe existir la baja comunicada por FIE/FIER",
  "Corregir y reenviar tras recibir la respuesta con error",
  "No se aplica el plazo RED general a este empleador",
];
const redSpecs = [
  [
    "La copia en papel ya no se entrega a la empresa",
    "Una trabajadora pregunta si debe llevar a recursos humanos la copia del parte médico. El proceso comienza en enero de 2027.",
    RFIE,
    "FIE recibido mediante SILTRA",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "La empresa conoce los datos administrativos por FIE/FIER; no exige una copia en papel.",
  ],
  [
    "Baja recibida por FIE",
    "El INSS comunica hoy una baja médica a una empresa incluida en RED. Deben prepararse los datos económicos.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Acción DE",
  ],
  [
    "Parte de confirmación ordinario",
    "La empresa recibe en FIE una confirmación de un proceso común ya informado. No es empresa excluida ni colaboradora especial.",
    RNONE,
    "Sin nueva transmisión empresarial",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "Consultar FIE; no retransmitir la confirmación",
  ],
  [
    "Alta médica ordinaria",
    "FIE comunica el alta. La empresa es ordinaria y ya transmitió los datos económicos de la baja.",
    RNONE,
    "Sin nueva transmisión empresarial",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "Actualizar la gestión interna sin remitir un parte de alta",
  ],
  [
    "FIE no es FDI",
    "El autorizado confunde el fichero que recibe del INSS con el mensaje que envía la empresa.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "FIE informa; FDI/IT Online transmite datos empresariales",
  ],
  [
    "Autorización SLD y usuario principal",
    "El usuario principal de una autorización del Sistema de Liquidación Directa necesita descargar las novedades de IT.",
    RFIE,
    "FIE recibido mediante SILTRA",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "FIE en formato de texto",
  ],
  [
    "Autorización RED Directo",
    "La empresa usa RED Directo y necesita consultar las comunicaciones del INSS.",
    RFIE,
    "FIER en RED Online",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "FIER permite descargar la información en formato de hoja de cálculo",
  ],
  [
    "Empleador del hogar sin RED",
    "Un empleador del hogar no está obligado a incorporarse a RED y necesita conocer la baja de su empleada.",
    REXEMPT,
    "Carta, SMS, Sede o Importass",
    "No se aplica el plazo RED general a este empleador",
    "Contingencia común",
    "Canales alternativos oficiales",
  ],
  [
    "Datos económicos sin baja previa en FIE",
    "La gestoría intenta enviar DE, pero todavía no existe en la base del INSS la baja previamente comunicada a la empresa.",
    RFIE,
    "FIER en RED Online",
    "Antes de enviar: debe existir la baja comunicada por FIE/FIER",
    "Contingencia común",
    "Verificar la existencia previa de la baja",
  ],
  [
    "Identificación básica del proceso",
    "La baja ya está en FIE. Deben coincidir régimen, CCC, NAF, contingencia y fecha de baja antes de abrir el formulario económico.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Régimen, CCC, NAF, contingencia y fecha de baja",
  ],
  [
    "Puesto de trabajo demasiado corto",
    "El mensaje consigna «1» como puesto. SILTRA devuelve el error 158.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia común",
    "Puesto con al menos 4 caracteres y no formado solo por números o símbolos",
  ],
  [
    "Funciones insuficientes",
    "El campo funciones contiene «oficina», menos de 15 caracteres. La respuesta devuelve el error 159.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia común",
    "Descripción de funciones de al menos 15 caracteres",
  ],
  [
    "CNO discordante",
    "El FDI contiene un CNO que no corresponde al puesto real acreditado. Debe corregirse antes del envío.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia común",
    "CNO coherente con la ocupación",
  ],
  [
    "CCC de otra empresa",
    "El autorizado selecciona por error el CCC de otro cliente aunque el NAF y la baja pertenecen a la empresa correcta.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia común",
    "CCC y NAF del mismo vínculo laboral",
  ],
  [
    "Base común: retribución mensual",
    "Baja el 15 de enero de 2027. Alta todo noviembre de 2026 y salario mensual. Base CC de noviembre: 2.400 euros. Aplica la regla vigente desde 1-12-2026.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Base reguladora diaria: 80,00 €",
  ],
  [
    "Base profesional con horas extraordinarias",
    "Baja por AT el 12 de enero de 2027. Base CP de noviembre sin horas extra: 3.000 euros/30 días. Horas extra del año anterior al mes previo: 730 euros/365.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia profesional",
    "Base reguladora diaria: 102,00 €",
  ],
  [
    "Cuantía común en el día 10",
    "La base reguladora diaria es 80 euros y el proceso común está en su día 10.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Subsidio diario: 48,00 € (60 %)",
  ],
  [
    "Cuantía común desde el día 21",
    "La base reguladora diaria es 80 euros y el proceso común alcanza el día 21.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Subsidio diario: 60,00 € (75 %)",
  ],
  [
    "Cuantía profesional",
    "La base reguladora diaria profesional es 102 euros. Calcula el subsidio desde el día siguiente a la baja.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia profesional",
    "Subsidio diario: 76,50 € (75 %)",
  ],
  [
    "Día de la baja por accidente de trabajo",
    "Una persona sufre AT y causa baja ese mismo día. Distingue salario del día y nacimiento del subsidio.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia profesional",
    "Salario íntegro el día de la baja; subsidio desde el día siguiente",
  ],
  [
    "Ingreso en la empresa en el mismo mes",
    "Alta el 1 de enero de 2027 y baja común el día 10. Base por los días 1 a 9: 900 euros.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Base reguladora diaria: 100,00 € (900/9)",
  ],
  [
    "Ingreso en la empresa el mes anterior",
    "Alta el 10 de diciembre de 2026 y baja el 8 de enero de 2027. Base de diciembre: 1.650 euros por 22 días.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Base reguladora diaria: 75,00 € (1.650/22)",
  ],
  [
    "Elegir la base según contingencia",
    "El borrador usa la base de contingencias comunes para un accidente de trabajo.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia profesional",
    "Base de contingencias profesionales, sin horas extraordinarias en ese componente",
  ],
  [
    "Conceptos no periódicos",
    "Existen conceptos retributivos no periódicos no prorrateados en la base mensual. Deben declararse separadamente conforme al anexo.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Cotizaciones por otros conceptos y días del período correspondiente",
  ],
  [
    "Horas extraordinarias",
    "En una contingencia profesional existen horas extraordinarias cotizadas en el período anual de referencia.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia profesional",
    "Importe de horas extraordinarias y días cotizados del período",
  ],
  [
    "Días 4 a 15 de enfermedad común",
    "El proceso común llega al día 8. Debe identificarse quién soporta el subsidio legal durante este tramo.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Subsidio a cargo del empresario del día 4 al 15",
  ],
  [
    "Pago delegado desde el día 16",
    "El proceso común continúa en el día 18. La empresa abona en nómina por pago delegado, sin confundirlo con el coste de los días 4 a 15.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Pago delegado desde el día 16, salvo supuesto excluido",
  ],
  [
    "Situación especial: menstruación incapacitante",
    "Baja en enero de 2027 por menstruación incapacitante secundaria. Aplica la regulación especial vigente.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común especial",
    "60 % desde el primer día al 20; 75 % desde el 21",
  ],
  [
    "Donación de órganos o tejidos",
    "La baja especial se inicia en enero de 2027 por donación para trasplante.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común especial",
    "100 % de la base reguladora desde el nacimiento del derecho",
  ],
  [
    "Pluriempleo",
    "La misma persona está de alta en dos empresas. Ambas reciben la baja por FIE.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "Cada empresa transmite los datos de su relación laboral",
  ],
  [
    "Empresa colaboradora por contingencias profesionales",
    "La empresa asume la colaboración prevista y gestiona una baja profesional de su plantilla.",
    RFULL,
    "FDI completo / INCAWEB",
    R3,
    "Contingencia profesional",
    "Baja, confirmación y alta en el supuesto especial",
  ],
  [
    "Empresa excluida de IT común",
    "La empresa pertenece a un colectivo excluido de IT por contingencias comunes.",
    RFULL,
    "FDI completo / INCAWEB",
    R3,
    "Contingencia común",
    "Mantiene la transmisión de baja, confirmación y alta",
  ],
  [
    "Respuesta SILTRA con errores 158 y 159",
    "El mensaje DE es rechazado porque puesto y funciones no superan las validaciones mínimas.",
    RFIX,
    "FDI mediante SILTRA o servicio IT Online",
    "Corregir y reenviar tras recibir la respuesta con error",
    "Contingencia común",
    "Corregir ambos campos; no crear otra baja médica",
  ],
  [
    "FIE 5.0",
    "En julio de 2026 el programa de nómina intenta leer el diseño FIE anterior. La descarga usa ya la versión vigente desde 16-6-2026.",
    RFIE,
    "FIE recibido mediante SILTRA",
    "Sin nuevo plazo empresarial para confirmación o alta",
    "Contingencia común",
    "Adaptar la lectura al diseño FIE 5.0",
  ],
  [
    "Síntesis completa del circuito",
    "En enero de 2027 la empresa recibe por FIE una baja común, verifica CCC y NAF, remite DE en plazo y después recibe confirmación y alta.",
    RDE,
    "FDI mediante SILTRA o servicio IT Online",
    R3,
    "Contingencia común",
    "No exigir papel; enviar DE una vez; consultar después confirmación y alta en FIE",
  ],
];
function redLegal(s, n) {
  const refs = [
    {
      kind: "Norma",
      label: "RD 625/2014 · Gestión y control de la IT",
      article: "Artículo 7.1 a 3",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2014-7684#a7",
      rule: "El INSS comunica a la empresa los datos administrativos y la empresa transmite por RED los datos económicos de la baja de inmediato y, como máximo, en tres días hábiles desde su recepción.",
    },
    {
      kind: "Norma",
      label: "Orden ESS/1187/2015, modificada por Orden ISM/2/2023",
      article: "Artículo 11 y anexo III",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-6839#a11",
      rule: "La empresa o empresas transmiten por RED los datos del anexo III; incluye identificación, cotización, puesto y funciones, con las particularidades previstas.",
    },
    {
      kind: "Guía oficial",
      label: "Seguridad Social · Preguntas frecuentes de IT",
      article: "FIE, FIER y datos económicos",
      url: "https://www.seg-social.es/wps/portal/wss/internet/FAQ/48581",
      rule: "FIE/FIER comunica información a la empresa; FDI o IT Online sirve para remitir la información empresarial que corresponda.",
    },
  ];
  if (n >= 15 && n <= 30)
    refs.push(
      {
        kind: "Norma",
        label: "LGSS · Incapacidad temporal",
        article: "Artículos 171 y 173, redacción con efectos 1-12-2026",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a171",
        rule: "La base reguladora y el nacimiento del subsidio dependen de la contingencia, la fecha, el período de alta y la regla temporal aplicable.",
      },
      {
        kind: "Norma",
        label: "Real Decreto-ley 31/2026 · Mejora de la acción protectora",
        article: "Artículo 1.4 y disposición final cuarta",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-21872",
        rule: "La nueva redacción de los artículos 171 y 173 produce efectos el 1 de diciembre de 2026; estos casos se sitúan en 2027.",
      },
    );
  if ([11, 12, 33].includes(n))
    refs.push({
      kind: "Guía oficial",
      label: "Boletín de Noticias RED 6/2024",
      article: "Errores 158 y 159",
      url: "https://www.seg-social.es/wps/wcm/connect/wss/9fd95acb-3604-453a-886d-5d0a1569ac42/BNR%2B06-2024.pdf?MOD=AJPERES",
      rule: "El puesto requiere al menos cuatro caracteres y las funciones al menos quince; no pueden consistir solo en números o símbolos.",
    });
  if (n === 34)
    refs.push({
      kind: "Guía oficial",
      label: "Seguridad Social · FIE 5.0",
      article: "Entrada en funcionamiento 16-6-2026",
      url: "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/5300/3827/e8dafb74-f2f2-43fe-a8e1-9be3c10c6486/fie50",
      rule: "Los ficheros recibidos por SILTRA y descargados por FIER se ajustan al diseño FIE 5.0 desde esa fecha.",
    });
  return {
    references: refs,
    application: `En este supuesto corresponde «${s[2]}» mediante «${s[3]}». Pauta temporal: ${s[4]}. Dato decisivo: ${s[6]}.`,
    judgments: [],
    reviewed: "13/11/2026",
  };
}
const rSel = (id, label, value, options, feedback) => ({
  id,
  label,
  value,
  type: "select",
  options,
  feedback,
});
const redCases = redSpecs.map((s, i) => {
  const n = i + 1,
    level =
      n <= 10
        ? "Inicial"
        : n <= 20
          ? "Intermedio"
          : n <= 30
            ? "Avanzado"
            : "Síntesis",
    alternatives = [
      s[6],
      redSpecs[(i + 1) % redSpecs.length][6],
      redSpecs[(i + 2) % redSpecs.length][6],
      "No realizar ninguna comprobación ni conservar respuesta",
    ],
    uniqueAlternatives = [...new Set(alternatives)],
    rotation = n % uniqueAlternatives.length,
    criticalOptions = [
      ...uniqueAlternatives.slice(rotation),
      ...uniqueAlternatives.slice(0, rotation),
    ];
  return {
    id: `red-${String(n).padStart(2, "0")}`,
    group: "red-it",
    order: n,
    title: s[0],
    desc: s[1],
    level,
    time:
      n <= 10 ? "12 min" : n <= 20 ? "16 min" : n <= 30 ? "20 min" : "25 min",
    route: "Sistema RED / SILTRA · Incapacidad temporal",
    story: s[1],
    evidence: [
      {
        label: "Referencia docente",
        value: `RED-IT-${String(n).padStart(2, "0")}`,
      },
      { label: "Tipo de proceso", value: s[5] },
      {
        label: "Cuestión que debes resolver",
        value: "Identifica el dato económico u operativo correcto a partir de los hechos.",
      },
    ],
    fields: [
      rSel(
        "actuacion",
        "Actuación empresarial que corresponde",
        s[2],
        rActions,
        "Distingue la información que recibe la empresa, los datos que transmite y los supuestos especiales.",
      ),
      rSel(
        "canal",
        "Canal o fichero adecuado",
        s[3],
        rChannels,
        "FIE/FIER y FDI cumplen funciones distintas; SILTRA no es el único acceso en todos los casos.",
      ),
      rSel(
        "plazo",
        "Plazo o pauta temporal",
        s[4],
        rTerms,
        "El plazo de tres días se cuenta desde la recepción de la comunicación de la baja, no desde cualquier confirmación o alta.",
      ),
      rSel(
        "dato_clave",
        "Resultado o dato que debe constar",
        s[6],
        criticalOptions,
        "Aplica la regla del supuesto; no copies una pauta de otro proceso o contingencia.",
      ),
    ],
    act: "Gestión empresarial de incapacidad temporal",
    why: `Corresponde ${s[2]} mediante ${s[3]}.`,
    incident:
      "Ordena el circuito, selecciona el canal y completa el dato económico u operativo. La ficha es una simulación y no genera una transmisión RED.",
    sources: [
      {
        label: "RD 625/2014 · art. 7",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-2014-7684#a7",
      },
      {
        label: "Orden ISM/2/2023",
        url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-781",
      },
      {
        label: "FAQ oficial de IT",
        url: "https://www.seg-social.es/wps/portal/wss/internet/FAQ/48581",
      },
    ],
    reflection: n >= 21,
    legal: redLegal(s, n),
  };
});
groups["red-it"] = "RED / SILTRA · Incapacidad temporal";
cases.push(...redCases);
