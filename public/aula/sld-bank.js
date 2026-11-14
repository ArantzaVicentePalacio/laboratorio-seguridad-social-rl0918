// SLD / Cotización. Expedientes docentes fechados y reglas verificadas a 13-11-2026.
const sldDocsUrl =
  "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/5300/2837/2838/2840?changeLanguage=es";
const sldTechUrl =
  "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/5300/2837/2838/2841/187199?changeLanguage=es";
const sldActions = [
  "Preparar y enviar bases de una liquidación ordinaria",
  "Consultar trabajadores y tramos y subsanar la información",
  "Revisar los cálculos antes de confirmar",
  "Confirmar la liquidación y obtener sus documentos",
  "Gestionar la modalidad de pago o los datos bancarios",
  "Rectificar una liquidación ya confirmada",
  "Preparar una liquidación complementaria",
  "Comunicar o corregir conceptos retributivos abonados (CRA)",
  "Revisar una liquidación parcial o un saldo acreedor",
];
const sldTypes = [
  "L00 · Ordinaria",
  "L02 · Salarios de tramitación",
  "L03 · Salarios retroactivos",
  "L13 · Vacaciones retribuidas y no disfrutadas",
  "L90 · Incremento de bases",
  "L91 · Nuevos trabajadores o tramos",
];
const sf = (id, label, value, options, feedback) => ({
  id,
  label,
  value,
  type: "select",
  options,
  feedback,
});
const sn = (id, label, value, feedback) => ({
  id,
  label,
  value,
  type: "number",
  min: 0,
  max: 1000000,
  step: "0.01",
  feedback,
});
const st = (id, label, value) => ({ id, label, value, type: "text" });
const sType = (value) =>
  sf(
    "tipo",
    "Tipo de liquidación",
    sldTypes[value],
    sldTypes,
    "Distingue período ordinario, causa de la diferencia y si ya existían trabajador y tramo liquidados.",
  );
const sCheck = (value, options, feedback) =>
  sf(
    "control",
    "Comprobación o siguiente actuación",
    value,
    options,
    feedback ||
      "Revisa la fase de la liquidación y el alcance de los documentos recibidos.",
  );
const sldSpecs = [
  {
    title: "Primera liquidación ordinaria",
    story:
      "La gestoría prepara las cuotas de octubre de 2026 de Talleres Levante, SL. El expediente identifica el CCC docente 12000000001, Régimen General y período 2026-10. La plantilla consta de alta y no existen diferencias de meses anteriores.",
    action: 0,
    type: 0,
    fields: [
      st("ccc", "CCC de la liquidación", "12000000001"),
      st("periodo", "Período de liquidación (AAAA-MM)", "2026-10"),
    ],
    why: "Se prepara L00 para el CCC y mes de devengo indicados. La TGSS calcula las cuotas por trabajador con los datos de afiliación y los que aporta la empresa.",
    tags: ["general"],
  },
  {
    title: "Trabajadora ausente del fichero",
    story:
      "La plantilla de octubre incluye a Nora, NAF docente 120000000001, pero el fichero de bases la omite. Su alta ya figura correctamente en TGSS y todavía no se ha confirmado la liquidación.",
    action: 1,
    type: 0,
    fields: [
      st("naf", "NAF que debe incorporarse", "120000000001"),
      sCheck("Consultar sus tramos y completar las bases de L00", [
        "Consultar sus tramos y completar las bases de L00",
        "Crear un NAF diferente",
        "Confirmar sin revisar a Nora",
        "Usar L91 aunque siga abierto el período ordinario",
      ]),
    ],
    why: "Primero se contrasta la plantilla y los tramos. En el período ordinario abierto se completa L00; no se inventa otra identificación ni se usa automáticamente L91.",
    tags: ["tramos"],
  },
  {
    title: "Un mes, dos tramos",
    story:
      "El fichero de trabajadores y tramos de octubre de 2026 refleja actividad del día 1 al 10 e IT del 11 al 31. El programa ha enviado una única base para el mes completo.",
    action: 1,
    type: 0,
    fields: [
      sn("tramos", "Número de tramos que deben respetarse", 2),
      sCheck("Distribuir los datos por los tramos informados por TGSS", [
        "Distribuir los datos por los tramos informados por TGSS",
        "Mantener un único tramo porque el mes es uno",
        "Eliminar la IT",
        "Cambiar por sí misma la fecha médica",
      ]),
    ],
    why: "La construcción de tramos delimita períodos con condiciones homogéneas. Debe respetarse la información de TGSS y subsanarse en origen cualquier discordancia acreditada.",
    tags: ["tramos", "it"],
  },
  {
    title: "Distinguir bases comunes y profesionales",
    story:
      "La nómina de octubre de 2026 acredita remuneración computable con prorrata de 2.500 € y 150 € adicionales de horas extraordinarias. No se alcanzan los límites de cotización aplicables.",
    action: 0,
    type: 0,
    fields: [
      sn("base_cc", "Base de contingencias comunes (€)", 2500),
      sn("base_cp", "Base de contingencias profesionales (€)", 2650),
    ],
    why: "Las horas extraordinarias no integran la base común, pero sí la profesional, sin perjuicio de su cotización adicional: 2.500 € y 2.650 €.",
    tags: ["bases"],
  },
  {
    title: "El borrador no acredita el ingreso",
    story:
      "SILTRA devuelve un Documento de Cálculo de la Liquidación (DCL) y un borrador de RNT. La empresa quiere archivar el DCL como justificante de pago.",
    action: 2,
    type: 0,
    fields: [
      sCheck(
        "Revisar, confirmar y obtener el RLC; comprobar después el ingreso",
        [
          "Revisar, confirmar y obtener el RLC; comprobar después el ingreso",
          "Dar la cuota por pagada al recibir el DCL",
          "Destruir el borrador",
          "Pedir un nuevo CCC",
        ],
      ),
    ],
    why: "El DCL informa del cálculo. La confirmación genera la RNT y el RLC que procedan; la emisión del recibo tampoco prueba por sí sola que se haya pagado.",
    tags: ["general", "pago"],
  },
  {
    title: "Confirmar tras revisar",
    story:
      "Todos los trabajadores de octubre están calculados y la gestoría ha contrastado bases, deducciones y total. Todavía no ha confirmado L00.",
    action: 3,
    type: 0,
    fields: [
      sCheck("Obtener RNT definitiva y RLC y comprobar la modalidad de pago", [
        "Obtener RNT definitiva y RLC y comprobar la modalidad de pago",
        "Guardar solo el fichero de bases enviado",
        "Confundir RNT con recibo bancario",
        "Volver a afiliar a la plantilla",
      ]),
    ],
    why: "Tras revisar se confirma y se obtienen los documentos definitivos correspondientes. Debe atenderse separadamente al ingreso.",
    tags: ["general", "pago"],
  },
  {
    title: "Último día para solicitar el cálculo",
    story:
      "La L00 de octubre de 2026 tiene como plazo reglamentario de ingreso el mes de noviembre, que termina el día 30. Se pregunta por el límite general de solicitud y aportación de datos en SLD.",
    action: 0,
    type: 0,
    fields: [
      {
        id: "limite",
        label: "Fecha límite de solicitud y datos",
        type: "date",
        value: "2026-11-29",
      },
    ],
    why: "La solicitud y los datos deben aportarse hasta el penúltimo día natural del plazo de ingreso: 29 de noviembre. Debe dejarse margen para corregir incidencias y obtener cálculo.",
    tags: ["plazo"],
  },
  {
    title: "Plazo de ingreso y plazo de presentación",
    story:
      "La liquidación ordinaria de octubre de 2026 está confirmada, con pago electrónico. No existe autorización de plazo especial. Se pregunta por la fecha final del plazo reglamentario de ingreso en noviembre.",
    action: 4,
    type: 0,
    fields: [
      {
        id: "ingreso",
        label: "Último día del plazo reglamentario",
        type: "date",
        value: "2026-11-30",
      },
    ],
    why: "La regla general de ingreso es el mes siguiente al devengo: hasta el 30 de noviembre. No se confunde con el límite de solicitud y datos del penúltimo día ni con el horario operativo del canal de pago.",
    tags: ["plazo", "pago"],
  },
  {
    title: "Cuenta bancaria discordante",
    story:
      "El mandato autorizado para cargo en cuenta corresponde al IBAN docente ES9121000418450200051332. La cuenta mostrada en el servicio no coincide y la liquidación aún no está confirmada.",
    action: 4,
    type: 0,
    fields: [
      st(
        "iban",
        "IBAN acreditado en el mandato docente",
        "ES9121000418450200051332",
      ),
      sCheck(
        "Comunicar el dato correcto y comprobar sus efectos antes de confirmar",
        [
          "Comunicar el dato correcto y comprobar sus efectos antes de confirmar",
          "Cambiar solo la nómina local",
          "Inventar un mandato nuevo",
          "Confirmar sin revisar la cuenta",
        ],
      ),
    ],
    why: "Debe comunicarse la cuenta acreditada y comprobar la fecha de efectos y la modalidad. Corregir el programa de nómina no modifica por sí solo los datos comunicados a TGSS.",
    tags: ["banco"],
  },
  {
    title: "Respuesta con bases pendientes",
    story:
      "El fichero de respuesta indica que faltan bases para un tramo de una persona trabajadora. La transmisión se recibió, pero la liquidación no está calculada en su totalidad.",
    action: 1,
    type: 0,
    fields: [
      sCheck("Completar el tramo pendiente y comprobar una nueva respuesta", [
        "Completar el tramo pendiente y comprobar una nueva respuesta",
        "Equiparar recepción del fichero a liquidación completa",
        "Dar de baja al trabajador para eliminar el error",
        "Ignorar la respuesta porque no es un RLC",
      ]),
    ],
    why: "La recepción técnica no equivale a cálculo ni confirmación. Debe corregirse el dato y comprobarse el estado de la liquidación.",
    tags: ["tramos"],
  },
  {
    title: "Prorrata de pagas extraordinarias",
    story:
      "Retribución mensual computable de 1.800 € y dos pagas extraordinarias anuales de 1.800 € cada una. Mes completo, cotización mensual, sin otros conceptos ni aplicación de topes.",
    action: 0,
    type: 0,
    fields: [
      sn("prorrata", "Prorrata mensual de extras (€)", 300),
      sn("base_cc", "Base común mensual (€)", 2100),
    ],
    why: "Las percepciones superiores al mes se prorratean: 3.600 / 12 = 300 €. La base es 1.800 + 300 = 2.100 €.",
    tags: ["bases"],
  },
  {
    title: "Cuota común de empresa y trabajador",
    story:
      "En octubre de 2026 la base común es 3.000 €. Para este cálculo aislado de contingencias comunes se aplican los tipos 23,60 % empresa y 4,70 % persona trabajadora. No se pide la cuota total de todos los conceptos.",
    action: 2,
    type: 0,
    fields: [
      sn("cuota_empresa", "Cuota empresarial por CC (€)", 708),
      sn("cuota_trabajador", "Cuota de la persona trabajadora por CC (€)", 141),
    ],
    why: "3.000 × 23,60 % = 708 € y 3.000 × 4,70 % = 141 €. Desempleo, formación, MEI y otras cuotas se revisan por separado.",
    tags: ["tipos"],
  },
  {
    title: "Trabajo a tiempo parcial",
    story:
      "En octubre de 2026 el contrato parcial acredita 80 horas ordinarias, remuneración computable de 1.000 € y prorrata de extras de 100 €. La base resultante supera el mínimo por horas aplicable y no alcanza el máximo.",
    action: 0,
    type: 0,
    fields: [
      sn("horas", "Horas ordinarias que deben constar", 80),
      sn("base_cc", "Base común (€)", 1100),
    ],
    why: "Se informa la base de 1.100 € y las horas de la situación parcial cuando proceda según las reglas SLD. No se sustituye la remuneración real por la de una jornada completa.",
    tags: ["bases", "tramos"],
  },
  {
    title: "Horas extraordinarias en la ficha de bases",
    story:
      "La remuneración computable con extras prorrateadas asciende a 2.250 €. Se abonan además 150 € de horas extraordinarias no debidas a fuerza mayor. No operan topes.",
    action: 0,
    type: 0,
    fields: [
      sn("base_cc", "Base común (€)", 2250),
      sn("base_cp", "Base profesional (€)", 2400),
      sn(
        "horas_extra",
        "Importe sujeto a cotización adicional por horas extra (€)",
        150,
      ),
    ],
    why: "Las bases son 2.250 € para CC y 2.400 € para CP; 150 € se identifican también para su cotización adicional por horas extraordinarias.",
    tags: ["bases"],
  },
  {
    title: "IT y compensación de pago delegado",
    story:
      "La nómina incluye un pago delegado de IT, pero el cálculo SLD no reconoce la compensación. La información de la entidad responsable y el tramo deben contrastarse antes de confirmar.",
    action: 1,
    type: 0,
    fields: [
      sCheck(
        "Contrastar tramo, prestación y datos de la entidad y subsanar la discrepancia",
        [
          "Contrastar tramo, prestación y datos de la entidad y subsanar la discrepancia",
          "Reducir la base salarial por el importe del subsidio",
          "Aplicar una deducción inventada",
          "Resolver la contingencia desde el fichero de bases",
        ],
      ),
    ],
    why: "La compensación depende de los datos y reglas aplicables al proceso. La base de cotización no se reduce simplemente por el subsidio pagado.",
    tags: ["it", "general"],
  },
  {
    title: "Cargo en cuenta en mes ordinario",
    story:
      "El 21 de noviembre de 2026 la empresa ha revisado L00 y quiere cargo en cuenta. Existe mandato y cuenta válida. No hay ampliación extraordinaria de plazo.",
    action: 4,
    type: 0,
    fields: [
      sn(
        "dia_cierre",
        "Último día general de confirmación para cargo en cuenta en noviembre",
        22,
      ),
      sCheck(
        "Confirmar dentro del cierre y comprobar después el cargo bancario",
        [
          "Confirmar dentro del cierre y comprobar después el cargo bancario",
          "Esperar al día 30 para pedir cargo en cuenta",
          "Considerar pagado el recibo desde el día 21",
          "Solicitar cargo en cuenta sin mandato",
        ],
      ),
    ],
    why: "El cierre general es el día 22 inclusive; en febrero y diciembre es el 20. El cargo efectivo y su éxito se comprueban separadamente.",
    tags: ["banco"],
  },
  {
    title: "Cierre especial de diciembre",
    story:
      "La empresa quiere domiciliar en diciembre de 2026 la liquidación de noviembre. Debe aplicar el cierre específico de diciembre, sin ampliación excepcional.",
    action: 4,
    type: 0,
    fields: [
      sn(
        "dia_cierre",
        "Último día general para cargo en cuenta en diciembre",
        20,
      ),
    ],
    why: "En diciembre y febrero el cierre general de cargo en cuenta es el día 20 inclusive, frente al día 22 de los otros meses.",
    tags: ["banco"],
  },
  {
    title: "Confirmación después del cierre bancario",
    story:
      "El 24 de noviembre de 2026 la liquidación de octubre está calculada y se confirma. La empresa pretende solicitar cargo en cuenta de ese mes.",
    action: 4,
    type: 0,
    fields: [
      sCheck(
        "Utilizar pago electrónico y efectuar el ingreso dentro del plazo",
        [
          "Utilizar pago electrónico y efectuar el ingreso dentro del plazo",
          "Dar por admitido cargo en cuenta hasta el último día",
          "Esperar al mes siguiente sin consecuencias",
          "Dar la liquidación por pagada al confirmarla",
        ],
      ),
    ],
    why: "Una confirmación posterior al cierre general de cargo en cuenta se tramita por pago electrónico. Aún debe realizarse y comprobarse el ingreso en plazo.",
    tags: ["banco", "pago"],
  },
  {
    title: "CRA y conceptos excluidos de base",
    story:
      "Una empresa ha transmitido sus bases, pero excluye de CRA un concepto retributivo abonado porque no integra la base. Se presupone acreditado su carácter retributivo y el tratamiento de inclusión o exclusión.",
    action: 7,
    fields: [
      sCheck(
        "Comunicar todos los conceptos retributivos abonados con su clasificación correspondiente",
        [
          "Comunicar todos los conceptos retributivos abonados con su clasificación correspondiente",
          "Comunicar únicamente lo incluido en la base",
          "Sustituir el fichero de bases por CRA",
          "Suprimir las retribuciones en especie",
        ],
      ),
    ],
    why: "El art. 147.3 LGSS exige comunicar todos los conceptos retributivos abonados, con independencia de su inclusión en la base. CRA no sustituye la liquidación de bases.",
    tags: ["cra"],
  },
  {
    title: "Mecanismo de Equidad Intergeneracional",
    story:
      "En octubre de 2026 se cotiza por jubilación sobre una base común de 2.000 €. Se aplican los tipos MEI de 2026: 0,75 % empresa y 0,15 % persona trabajadora.",
    action: 2,
    type: 0,
    fields: [
      sn("mei_empresa", "MEI empresarial (€)", 15),
      sn("mei_trabajador", "MEI de la persona trabajadora (€)", 3),
    ],
    why: "En este período, 2.000 × 0,75 % = 15 € y 2.000 × 0,15 % = 3 €. El MEI se revisa como concepto específico y con el tipo del año correspondiente.",
    tags: ["mei", "tipos"],
  },
  {
    title: "Atrasos de convenio: L03",
    story:
      "Un convenio publicado en octubre de 2026 reconoce diferencias salariales retroactivas de meses anteriores ya liquidados. La gestoría debe preparar las diferencias por cada mes y acreditar la causa y fecha de control.",
    action: 6,
    type: 2,
    fields: [
      sCheck(
        "Distribuir las diferencias por mes y usar las reglas de cada período",
        [
          "Distribuir las diferencias por mes y usar las reglas de cada período",
          "Sumar todos los atrasos a la L00 actual",
          "Aplicar a todos los meses la base máxima actual",
          "Usar L13 por tratarse de una complementaria",
        ],
      ),
    ],
    why: "L03 se utiliza para incrementos derivados de salarios retroactivos. Se individualizan meses, bases y condiciones y se determina el plazo según la causa de los atrasos.",
    tags: ["complementarias", "plazo"],
  },
  {
    title: "Vacaciones pendientes al cese: L13",
    story:
      "Una relación laboral finaliza con diez días de vacaciones retribuidas y no disfrutadas. Debe constar la situación asimilada al alta correspondiente y su cotización.",
    action: 6,
    type: 3,
    fields: [
      sn("dias_vacaciones", "Días de vacaciones pendientes del expediente", 10),
      sCheck("Comprobar la situación asimilada al alta y preparar L13", [
        "Comprobar la situación asimilada al alta y preparar L13",
        "Usar siempre L00 del mes posterior",
        "Omitir la cotización porque ya existe baja laboral",
        "Usar L03 como si fueran atrasos de convenio",
      ]),
    ],
    why: "L13 corresponde a vacaciones retribuidas y no disfrutadas. La comunicación de la situación y la cotización deben ser coherentes, incluso si el período cruza un mes.",
    tags: ["complementarias"],
  },
  {
    title: "Salarios de tramitación: L02",
    story:
      "Una readmisión obliga a abonar salarios de tramitación por un período pasado. La situación asimilada al alta ya está acreditada y debe liquidarse por su causa específica.",
    action: 6,
    type: 1,
    fields: [
      sCheck(
        "Identificar el período de salarios de tramitación y preparar L02",
        [
          "Identificar el período de salarios de tramitación y preparar L02",
          "Utilizar L13 de vacaciones",
          "Añadir todo a la base del mes de readmisión",
          "Liquidar solo la cuota de la persona trabajadora",
        ],
      ),
    ],
    why: "L02 responde a salarios de tramitación y requiere coherencia con los períodos y datos de afiliación correspondientes.",
    tags: ["complementarias"],
  },
  {
    title: "Incremento de bases: L90",
    story:
      "Fuera del período de presentación se detecta una base insuficiente de un tramo ordinario ya liquidado. Se ha comprobado que no son atrasos salariales de la causa L03, ni vacaciones, ni salarios de tramitación. Procede ingresar una diferencia positiva mediante complementaria.",
    action: 6,
    type: 4,
    fields: [
      sn(
        "diferencia",
        "Diferencia de base si se declaró 2.000 € y correspondían 2.300 €",
        300,
      ),
    ],
    why: "Para el incremento de bases descrito procede L90 y una diferencia de 300 €. El canal y los recargos se revisan según la causa y el momento; no se cambia el supuesto por una causa L03 inexistente.",
    tags: ["complementarias"],
  },
  {
    title: "Nuevo trabajador o tramo omitido: L91",
    story:
      "Después de terminar el período ordinario aparece un trabajador con alta válida en un mes ya liquidado, pero sin ningún tramo suyo incluido en la liquidación ordinaria. No se trata de incrementar una base ya presentada.",
    action: 6,
    type: 5,
    fields: [
      sCheck(
        "Incorporar por L91 los nuevos trabajadores o tramos ordinarios pendientes",
        [
          "Incorporar por L91 los nuevos trabajadores o tramos ordinarios pendientes",
          "Utilizar L90 como aumento de una base ya liquidada",
          "Duplicar el alta sin revisar afiliación",
          "Rectificar un tramo que nunca se liquidó",
        ],
      ),
    ],
    why: "L91 incorpora nuevos trabajadores o tramos de liquidaciones ordinarias; se diferencia del incremento de bases de un tramo existente.",
    tags: ["complementarias"],
  },
  {
    title: "Rectificación en el período en curso",
    story:
      "El 18 de noviembre de 2026 L00 de octubre ya está confirmada. Una corrección acreditada en afiliación cambia los tramos y el cálculo. Debe reabrirse la liquidación y comprobar los nuevos documentos.",
    action: 5,
    type: 0,
    fields: [
      sCheck(
        "Solicitar rectificación, recalcular y confirmar de nuevo comprobando el recibo",
        [
          "Solicitar rectificación, recalcular y confirmar de nuevo comprobando el recibo",
          "Borrar el RLC del ordenador para anularlo",
          "Crear L03 sin atrasos salariales",
          "Dar por modificada la liquidación al cambiar afiliación",
        ],
      ),
    ],
    why: "La rectificación modifica una liquidación confirmada. Debe obtenerse nuevo cálculo, confirmarse y comprobarse el efecto sobre el recibo y la modalidad de pago.",
    tags: ["rectificacion", "banco"],
  },
  {
    title: "Liquidación parcial con incidencias pendientes",
    story:
      "De 12 trabajadores, 10 están calculados y 2 tienen incidencias. Se estudia un borrador parcial mientras continúa la subsanación de los pendientes.",
    action: 8,
    type: 0,
    fields: [
      sn("pendientes", "Personas cuyo cálculo sigue pendiente", 2),
      sCheck(
        "Revisar el alcance parcial y resolver también los trabajadores no calculados",
        [
          "Revisar el alcance parcial y resolver también los trabajadores no calculados",
          "Considerar cumplida toda la plantilla al confirmar una parte",
          "Eliminar a los dos trabajadores de afiliación",
          "Repartir sus bases entre los otros diez",
        ],
      ),
    ],
    why: "Una liquidación parcial comprende solo los trabajadores calculados. Su confirmación no extingue la obligación respecto de los demás.",
    tags: ["general", "tramos"],
  },
  {
    title: "ERTE y exoneración no acreditada",
    story:
      "Una empresa con reducción temporal de jornada aplica una exoneración en la nómina, pero los tramos, las comunicaciones y las condiciones reconocidas por TGSS no coinciden. La gestoría todavía debe acreditar los requisitos del ERTE y del beneficio.",
    action: 1,
    type: 0,
    fields: [
      sCheck(
        "Verificar requisitos y datos en origen y subsanar por el cauce aplicable",
        [
          "Verificar requisitos y datos en origen y subsanar por el cauce aplicable",
          "Reducir manualmente la cuota sin justificación",
          "Inventar una peculiaridad de cotización",
          "Usar una base menor para reproducir la bonificación",
        ],
      ),
    ],
    why: "La cotización en reducción o suspensión temporal tiene reglas específicas. La exoneración depende de requisitos y comunicaciones acreditados: deben contrastarse tramos, situación, bases y beneficio; no se manipulan las bases para reproducir una deducción.",
    tags: ["general", "erte"],
  },
  {
    title: "Saldo acreedor",
    story:
      "El cálculo completo presenta un saldo a favor de la empresa por compensaciones válidamente reconocidas. Los datos bancarios de saldo acreedor deben revisarse y la liquidación está pendiente de confirmación.",
    action: 8,
    type: 0,
    fields: [
      sCheck(
        "Confirmar el saldo acreedor y comprobar la cuenta destinada a su abono",
        [
          "Confirmar el saldo acreedor y comprobar la cuenta destinada a su abono",
          "Emitir un ingreso negativo en el banco",
          "No confirmar porque no hay cuota a ingresar",
          "Confundir la cuenta de saldo acreedor con una modificación automática de toda cuenta",
        ],
      ),
    ],
    why: "El saldo acreedor tiene su circuito de confirmación y abono. Se revisa la cuenta destinada a este fin y no se trata como un pago negativo.",
    tags: ["general", "banco"],
  },
  {
    title: "Solidaridad sobre retribución superior al máximo",
    story:
      "En octubre de 2026 una retribución computable supera la base máxima. El programa limita correctamente la base ordinaria, pero omite revisar la cotización adicional de solidaridad sobre el exceso.",
    action: 2,
    type: 0,
    fields: [
      sCheck(
        "Mantener el tope de base y revisar por separado el exceso sujeto a solidaridad",
        [
          "Mantener el tope de base y revisar por separado el exceso sujeto a solidaridad",
          "Cotizar por CC sin tope sobre toda la retribución",
          "Omitir todo el exceso porque ya se alcanzó el máximo",
          "Aplicar solidaridad únicamente a la cuota empresarial de AT",
        ],
      ),
    ],
    why: "El art. 19 bis LGSS establece una cotización adicional sobre la retribución que excede de la base máxima para quienes están en su ámbito. Se aplican los tramos y tipos del año, sin suprimir el máximo ordinario.",
    tags: ["solidaridad"],
  },
  {
    title: "Síntesis de cálculo ordinario",
    story:
      "Octubre de 2026, cotización mensual y mes completo: salario computable 2.100 €, dos extras de 1.800 € anuales cada una y 100 € de horas extraordinarias. Sin otros conceptos ni topes. La plantilla y los tramos están correctos.",
    action: 0,
    type: 0,
    fields: [
      sn("prorrata", "Prorrata mensual (€)", 300),
      sn("base_cc", "Base común (€)", 2400),
      sn("base_cp", "Base profesional (€)", 2500),
      sCheck(
        "Enviar bases, revisar respuesta y cálculos, confirmar y comprobar el ingreso",
        [
          "Enviar bases, revisar respuesta y cálculos, confirmar y comprobar el ingreso",
          "Enviar CRA y considerar pagada la liquidación",
          "Confirmar sin revisar la RNT",
          "Usar L90 para el mes ordinario abierto",
        ],
      ),
    ],
    why: "3.600 / 12 = 300 €; CC = 2.400 € y CP = 2.500 €. La secuencia comprende envío, respuesta, revisión, confirmación y pago.",
    tags: ["bases", "general", "pago"],
  },
  {
    title: "Baja laboral e IT discordantes con los tramos",
    story:
      "Una persona finaliza la relación el día 20 de octubre de 2026 y existe IT desde el día 12. El programa prepara bases hasta el día 31 y TGSS muestra datos distintos. Es necesario contrastar documentos y fechas antes de liquidar.",
    action: 1,
    type: 0,
    fields: [
      sCheck(
        "Contrastar alta, baja e IT, subsanar en origen y solicitar los tramos correctos",
        [
          "Contrastar alta, baja e IT, subsanar en origen y solicitar los tramos correctos",
          "Forzar bases hasta el 31 sin comprobar la relación",
          "Cambiar la fecha médica desde SLD",
          "Excluir toda cotización de octubre",
        ],
      ),
    ],
    why: "Se reconcilian las fechas de afiliación y del proceso de IT y se actúa por el cauce competente. El fichero de bases no sustituye las altas, bajas o comunicaciones sanitarias.",
    tags: ["tramos", "it"],
  },
  {
    title: "Rectificación de un mes ya cerrado",
    story:
      "En noviembre de 2026 se pide reducir una base de una liquidación confirmada en un mes de presentación anterior. No se intenta usar el servicio de rectificación del período en curso. Se requiere el procedimiento de rectificación de períodos anteriores, con su tramitación y respuesta de TGSS.",
    action: 5,
    type: 0,
    fields: [
      sCheck(
        "Tramitar rectificación de período anterior y atender la validación y resolución de TGSS",
        [
          "Tramitar rectificación de período anterior y atender la validación y resolución de TGSS",
          "Restar la diferencia en la L00 actual",
          "Considerar automática la devolución al enviar el fichero",
          "Abrir L90 negativa para reducir bases",
        ],
      ),
    ],
    why: "Las especificaciones SLD contemplan la rectificación de liquidaciones de meses anteriores y la actuación de TGSS. La solicitud no equivale a aprobación ni a devolución automática; el documento provisional no se trata como definitivo.",
    tags: ["rectificacion", "tecnica"],
  },
  {
    title: "Dos causas, dos complementarias",
    story:
      "El mismo CCC tiene atrasos de convenio por enero a marzo y vacaciones no disfrutadas por un cese de octubre de 2026. Cada causa dispone de sus fechas y documentación.",
    action: 6,
    fields: [
      sf(
        "atrasos",
        "Tipo para los atrasos",
        sldTypes[2],
        sldTypes,
        "Los salarios retroactivos se distinguen de las vacaciones al cese.",
      ),
      sf(
        "vacaciones",
        "Tipo para las vacaciones",
        sldTypes[3],
        sldTypes,
        "La situación asimilada por vacaciones tiene su liquidación específica.",
      ),
      sCheck(
        "Separar causas, períodos y controles de plazo de cada liquidación",
        [
          "Separar causas, períodos y controles de plazo de cada liquidación",
          "Unir ambos importes en una sola L00",
          "Usar L91 para todas las diferencias",
          "Aplicar un plazo idéntico sin estudiar la causa",
        ],
      ),
    ],
    why: "L03 para atrasos y L13 para vacaciones. Se conservan por separado causas, períodos, fecha de control y reglas de ingreso.",
    tags: ["complementarias", "plazo"],
  },
  {
    title: "Cierre completo y trazabilidad empresarial",
    story:
      "La gestoría termina octubre de 2026 con L00 calculada, CRA comunicado y un RLC confirmado con pago electrónico. Debe comprobar que la empresa ha completado el ciclo de cotización y conservar evidencias.",
    action: 4,
    type: 0,
    fields: [
      sCheck(
        "Comprobar ingreso, RNT, RLC, respuestas y pendientes; archivar el expediente coherente",
        [
          "Comprobar ingreso, RNT, RLC, respuestas y pendientes; archivar el expediente coherente",
          "Archivar solo la nómina sin respuestas TGSS",
          "Considerar CRA como justificante de pago",
          "Dar por pagado el RLC porque se descargó",
        ],
      ),
    ],
    why: "La gestión completa exige verificar pago y estado, conciliar plantilla y documentos y conservar respuestas e incidencias. La confirmación o descarga del recibo no sustituye el ingreso.",
    tags: ["general", "pago", "cra"],
  },
];

function sldLegal(s) {
  const refs = [
    {
      kind: "Norma",
      label: "LGSS · Liquidación de cuotas",
      article: "Artículos 22 y 29",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a22",
      rule: "TGSS determina la cotización por trabajador en SLD, a solicitud del responsable y con datos suficientes. Las incidencias deben subsanarse y la rectificación sigue el procedimiento aplicable.",
    },
    {
      kind: "Guía oficial",
      label: "TGSS · Manuales de usuario SLD",
      article: "Procedimiento general, tramos, L00 y servicios asociados",
      url: sldDocsUrl,
      rule: "El circuito comprende trabajadores y tramos, bases, respuesta, cálculo, confirmación, documentos y actuaciones posteriores. Debe distinguirse entre dato recibido, liquidación calculada, confirmada e ingresada.",
    },
  ];
  if (s.tags.includes("bases"))
    refs.push({
      kind: "Norma",
      label: "LGSS y Reglamento de Cotización",
      article: "Art. 147 LGSS; arts. 23 y 24 RD 2064/1995",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1996-1579#a23",
      rule: "La base comprende la remuneración computable y la prorrata de conceptos superiores al mes. Las horas extraordinarias se excluyen de CC, se incluyen en CP y están sujetas a cotización adicional.",
    });
  if (s.tags.includes("erte"))
    refs.push({
      kind: "Norma",
      label: "LGSS · Cotización durante reducción o suspensión temporal",
      article: "Artículo 153 bis y disposición adicional 44.ª",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a153bis",
      rule: "La cotización empresarial durante las situaciones temporales y los beneficios asociados requieren aplicar sus reglas, acreditar condiciones y efectuar las comunicaciones correspondientes.",
    });
  if (s.tags.includes("plazo"))
    refs.push({
      kind: "Norma",
      label: "LGSS y Reglamento de Recaudación",
      article: "Art. 29.2 LGSS; art. 56 RD 1415/2004",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2004-11836#a56",
      rule: "La regla general de ingreso es el mes siguiente al devengo. En SLD la solicitud y datos se aportan hasta el penúltimo día natural; las complementarias exigen revisar la causa y sus reglas especiales.",
    });
  if (s.tags.includes("complementarias"))
    refs.push({
      kind: "Guía oficial",
      label: "TGSS · Liquidaciones complementarias",
      article: "L02, L03, L13, L90 y L91",
      url: sldDocsUrl,
      rule: "La causa y la existencia previa de trabajador y tramo determinan el tipo. No deben intercambiarse salarios retroactivos, vacaciones, salarios de tramitación, incrementos de base y nuevos tramos.",
    });
  if (s.tags.includes("banco"))
    refs.push({
      kind: "Guía oficial",
      label: "TGSS · Cargo en cuenta",
      article: "Cierre general de domiciliación",
      url: "https://www.seg-social.es/wps/portal/wss/internet/InformacionUtil/5300/1889/7019/38950/1181/1184",
      rule: "El cierre general es el día 22 inclusive, excepto febrero y diciembre, día 20, sin perjuicio de ampliaciones específicas. Los datos bancarios y las rectificaciones tienen efectos que deben comprobarse.",
    });
  if (s.tags.includes("cra"))
    refs.push({
      kind: "Norma",
      label: "LGSS · Conceptos retributivos abonados",
      article: "Artículo 147.3",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a147",
      rule: "Se comunican todos los conceptos retributivos abonados, con independencia de su inclusión en la base. El fichero CRA es distinto del de bases.",
    });
  if (s.tags.includes("mei"))
    refs.push({
      kind: "Norma",
      label: "LGSS · Mecanismo de Equidad Intergeneracional",
      article: "Artículo 127 bis y disposición transitoria 43.ª",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a127bis",
      rule: "El MEI tiene un calendario de tipos. Los casos fechados en 2026 usan 0,90 % total: 0,75 % empresarial y 0,15 % de la persona trabajadora.",
    });
  if (s.tags.includes("tipos"))
    refs.push({
      kind: "Guía oficial",
      label: "Seguridad Social · Bases y tipos 2026",
      article: "Régimen General",
      url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10957/583/582",
      rule: "Se aplican los tipos correspondientes al período y concepto. Los ejercicios muestran los parámetros de 2026 que utilizan y no presentan sus cuotas parciales como cuota total.",
    });
  if (s.tags.includes("solidaridad"))
    refs.push({
      kind: "Norma",
      label: "LGSS · Cotización adicional de solidaridad",
      article: "Artículo 19 bis y disposición transitoria 42.ª",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a19bis",
      rule: "La retribución superior a la base máxima queda sujeta, en el ámbito previsto, a cotización adicional por tramos y tipos anuales. Esto no elimina el máximo de la base ordinaria.",
    });
  if (s.tags.includes("tecnica") || s.tags.includes("rectificacion"))
    refs.push({
      kind: "Guía oficial",
      label: "TGSS · Especificaciones técnicas SLD",
      article: "Ficheros, respuestas y rectificación de períodos anteriores",
      url: sldTechUrl,
      rule: "Las solicitudes y respuestas tienen estados propios. Una solicitud de rectificación de períodos anteriores puede requerir actuación de TGSS y no implica aceptación automática.",
    });
  return {
    references: refs,
    application: s.why,
    judgments: [],
    reviewed: "13/11/2026",
  };
}

const sldCases = sldSpecs.map((s, i) => {
  const n = i + 1;
  return {
    id: `sld-${String(n).padStart(2, "0")}`,
    group: "sld",
    order: n,
    title: s.title,
    desc: s.story,
    story: s.story,
    level:
      n <= 10
        ? "Inicial"
        : n <= 20
          ? "Intermedio"
          : n <= 30
            ? "Avanzado"
            : "Síntesis",
    time:
      n <= 10 ? "12 min" : n <= 20 ? "16 min" : n <= 30 ? "20 min" : "25 min",
    route: "TGSS · SLD / Cotización empresarial",
    evidence: [
      {
        label: "Expediente docente",
        value: `SLD-${String(n).padStart(2, "0")}`,
      },
      {
        label: "Ámbito",
        value:
          "Régimen General empresarial · parámetros y período indicados en los hechos",
      },
      {
        label: "Material de trabajo",
        value:
          "Nómina, trabajadores y tramos, respuesta y documentos SLD descritos en el supuesto. Identificadores ficticios.",
      },
    ],
    fields: [
      sf(
        "actuacion",
        "Actuación de gestión",
        sldActions[s.action],
        sldActions,
        "Comprueba si estás preparando bases, subsanando, revisando, confirmando, pagando o corrigiendo una liquidación.",
      ),
      ...(s.type !== undefined ? [sType(s.type)] : []),
      ...s.fields,
    ],
    act: "Gestión empresarial de cotización en SLD",
    why: s.why,
    incident:
      "Prepara la ficha de gestión, introduce los datos o cálculos y ordena la actuación correspondiente. Revisa el período y los documentos antes de registrar la práctica.",
    sources: [{ label: "Manuales TGSS de SLD", url: sldDocsUrl }],
    reflection: n >= 21,
    legal: sldLegal(s),
  };
});
groups.sld = "SLD / Cotización · Gestión empresarial";
cases.push(...sldCases);
