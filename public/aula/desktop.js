// Mapa docente: los módulos no implementados se identifican expresamente.
const learningModules = [
  {
    id: "tgss",
    n: "01",
    title: "TGSS · Encuadramiento",
    status: "Disponible",
    summary:
      "Inscripción, afiliación, altas, bajas, variaciones y elección de cobertura.",
    role: "Persona interesada, empresa o representante, según el trámite.",
    scope:
      "El laboratorio reúne actuaciones de TGSS con formularios docentes. IMPORT@SS y Sistema RED son canales diferentes; no se presenta todo el encuadramiento empresarial como un servicio exclusivo de IMPORT@SS.",
    next: "#modulo/tgss",
    label: "Abrir laboratorio TGSS",
  },
  {
    id: "delta",
    n: "02",
    title: "Delt@ · Accidentes de trabajo",
    status: "Disponible",
    summary:
      "Preparar la declaración de un accidente y distinguir PAT, RATSB y comunicación urgente.",
    role: "Empresa, persona autónoma con cobertura o representante, según el caso.",
    scope:
      "La declaración del accidente no sustituye la baja médica, la asistencia ni los datos económicos transmitidos por RED. Deben distinguirse la remisión ordinaria y la comunicación urgente. El plazo vencido no equivale a una sanción impuesta automáticamente.",
    sources: [
      [
        "Documentación oficial Delt@",
        "https://delta.mites.gob.es/Delta2Web/info/documentacion.html",
      ],
    ],
    next: "#modulo/delta",
    label: "Abrir laboratorio Delt@",
  },
  {
    id: "cepross",
    n: "03",
    title: "CEPROSS · Enfermedades profesionales",
    status: "Disponible",
    summary:
      "Identificar quién comunica y preparar los datos laborales y de exposición requeridos.",
    role: "La entidad gestora o mutua elabora y transmite el parte; la empresa aporta la información requerida.",
    scope:
      "La comunicación inicial corresponde a los diez días hábiles siguientes al diagnóstico; la totalidad de datos se transmite en los cinco días hábiles siguientes a esa comunicación. No son un único plazo de cinco días desde cualquier requerimiento. Un diagnóstico aislado no basta para calificar automáticamente una enfermedad como profesional o como accidente.",
    sources: [
      [
        "Orden TAS/1/2007 · arts. 3 y 6",
        "https://www.boe.es/buscar/doc.php?id=BOE-A-2007-186",
      ],
      [
        "RD 1299/2006 · Cuadro de enfermedades profesionales",
        "https://www.boe.es/buscar/act.php?id=BOE-A-2006-22169",
      ],
    ],
    next: "#modulo/cepross",
    label: "Abrir laboratorio CEPROSS",
  },
  {
    id: "red",
    n: "04",
    title: "RED / SILTRA · Incapacidad temporal",
    status: "Disponible",
    summary:
      "Datos económicos de IT, información FIE/FIER, respuestas e incidencias.",
    role: "Empresa o autorizado RED; INSS y TGSS mantienen competencias distintas.",
    scope:
      "RED es el sistema de intercambio; SILTRA es una aplicación utilizada en ese ámbito. En el supuesto empresarial ordinario sujeto a RED, los datos de la baja se transmiten de inmediato y como máximo en tres días hábiles desde la recepción de la comunicación. El trabajador no entrega a la empresa una copia en papel del parte. No se confunden FIE/FIER con FDI ni se genera una respuesta oficial real.",
    sources: [
      [
        "RD 625/2014 · art. 7",
        "https://www.boe.es/buscar/act.php?id=BOE-A-2014-7684#a7",
      ],
    ],
    next: "#modulo/red",
    label: "Abrir laboratorio RED / SILTRA",
  },
  {
    id: "sld",
    n: "05",
    title: "SLD / Cotización",
    status: "Disponible",
    summary:
      "Bases y tramos, liquidación ordinaria, CRA, complementarias, rectificaciones y pago de cuotas.",
    role: "Empresa o autorizado RED; la TGSS calcula la liquidación a partir de los datos disponibles y aportados.",
    scope:
      "35 supuestos de gestión empresarial con revisión del cálculo, confirmación y comprobación del ingreso.",
    next: "#modulo/sld",
    label: "Abrir SLD / Cotización",
  },
  {
    id: "mutua",
    next: "#modulo/mutua",
    label: "Abrir prácticas de Mutua",
    n: "06",
    title: "Mutua · Asistencia y prestaciones",
    status: "Disponible",
    summary:
      "Circuito asistencial, documentación, pago directo y colaboración en IT.",
    role: "Persona protegida, empresa o mutua, según la actuación.",
    scope:
      "Se comprobará primero quién cubre la contingencia y cuál es su competencia. El volante asistencial no debe convertirse en un bloqueo de la atención urgente. La discrepancia sobre la contingencia no se resuelve simulando una decisión unilateral de la mutua: la determinación se encauza ante el INSS.",
    sources: [
      [
        "INSS · Servicios de incapacidad temporal",
        "https://sede.seg-social.gob.es/wps/portal/sede/sede/Ciudadanos/Incapacidad/201984",
      ],
    ],
  },
];
const learningRoutes = {
  cotizacion: {
    title: "Cotización empresarial, liquidación y pago de cuotas",
    steps: [
      "Comprueba CCC, período, plantilla y tramos de cotización.",
      "SLD: prepara bases, revisa respuesta, DCL y RNT y confirma la liquidación.",
      "Comprueba RLC e ingreso, o tramita la rectificación o complementaria que corresponda.",
    ],
    module: "sld",
  },
  encuadramiento: {
    title: "Identificación y encuadramiento",
    steps: [
      "TGSS: comprueba el titular, el régimen y el acto que corresponde.",
      "Prepara el expediente y resuelve las incidencias documentales antes de registrar la práctica.",
    ],
    module: "tgss",
  },
  accidente: {
    title: "Accidente de trabajo ya acreditado en el supuesto",
    steps: [
      "Prioriza la asistencia necesaria y comprueba la entidad de cobertura.",
      "Delt@: distingue la declaración ordinaria, sin baja y, cuando proceda, la comunicación urgente.",
      "Si hay baja y la empresa está sujeta a RED: prepara también sus datos económicos. Son actuaciones distintas.",
    ],
    module: "delta",
  },
  enfermedad: {
    title: "Enfermedad profesional comunicada en el supuesto",
    steps: [
      "CEPROSS: identifica la entidad gestora o mutua obligada a elaborar y transmitir el parte.",
      "La empresa aporta información sobre el puesto, agentes y exposición; no sustituye a la entidad transmisora.",
      "La mera sospecha exige el cauce de estudio correspondiente; el mapa no diagnostica ni decide la contingencia.",
    ],
    module: "cepross",
  },
  datosit: {
    title: "Datos empresariales de una baja médica",
    steps: [
      "Comprueba la comunicación administrativa recibida y que la empresa está sujeta a RED.",
      "Distingue la información recibida del INSS de los datos que remite la empresa.",
      "RED / SILTRA: prepara la transmisión económica; no exijas al trabajador un parte en papel.",
    ],
    module: "red",
  },
  asistencia: {
    title: "Asistencia por una contingencia profesional",
    steps: [
      "Comprueba la entidad que protege las contingencias profesionales y el circuito asistencial aplicable.",
      "El documento de asistencia no debe retrasar una atención urgente.",
      "La asistencia, la declaración del accidente y la comunicación económica son actuaciones diferenciadas.",
    ],
    module: "mutua",
  },
  discrepancia: {
    title: "Discrepancia sobre la contingencia de IT",
    steps: [
      "Reúne los hechos y antecedentes que permitan estudiar el origen de la incapacidad.",
      "El procedimiento de determinación de contingencia se dirige al INSS.",
      "La mutua participa según su competencia; no sustituye la resolución del INSS.",
    ],
    module: "mutua",
  },
};
const availableModules = ["tgss", "delta", "cepross", "red", "sld", "mutua"];
function gestorView() {
  return `<section class="consola-banner"><div><span class="eyebrow">DERECHO DE LA SEGURIDAD SOCIAL I · RL0918</span><h1>Consola de gestión</h1><p>Elige cómo quieres practicar y abre un espacio de trabajo.</p><div class="mode-buttons" aria-label="Modalidad de práctica">${[["local","Práctica local"],["personal","Cuenta personal"],["group","Grupo docente"]].map(([id,label]) => `<button data-practice-mode="${id}" aria-pressed="${cloud.mode().kind === id}" ${cloud.blocked || cloud.switching ? "disabled" : ""}>${label}</button>`).join("")}</div><small role="status">Modalidad actual · ${esc(cloud.mode().title)}. ${esc(cloud.mode().visibility)}</small></div><img class="brand-hero" src="icons/laboratorio-emblema-v2.png" alt="Emblema del Laboratorio de Seguridad Social" /></section><section class="panel route-finder"><h2>¿Qué actuación necesitas preparar?</h2><p>Este mapa orienta por una situación ya descrita. No diagnostica ni califica automáticamente la contingencia.</p><label for="learning-route">Selecciona el objetivo del expediente</label><select id="learning-route"><option value="">Elige una actuación</option>${Object.entries(
    learningRoutes,
  )
    .map(([id, r]) => `<option value="${id}">${esc(r.title)}</option>`)
    .join(
      "",
    )}</select><div id="route-result" role="status" aria-live="polite"></div></section><div class="section-head"><h2>Seis espacios de trabajo</h2><span class="muted">Seis módulos disponibles · 385 supuestos</span></div><div class="cards module-grid">${learningModules.map((m) => `<article class="card" data-module="${m.id}"><div class="module-top"><span class="num">${m.n}</span><span class="module-state ${availableModules.includes(m.id) ? "available" : ""}">${m.status}</span></div><h3>${m.title}</h3><p>${m.summary}</p><a class="btn ${availableModules.includes(m.id) ? "" : "secondary"}" href="${m.next || "#modulo/" + m.id}">${m.label || "Consultar alcance previsto"}</a></article>`).join("")}</div><section class="notice"><b>Antes de empezar</b><p>Los laboratorios TGSS, Delt@, CEPROSS, RED / SILTRA y SLD / Cotización permiten practicar, guardar el progreso con cuenta y trabajar en grupos docentes. El espacio de Mutua permite preparar expedientes de asistencia y prestaciones.</p><a href="#tutorial">Consultar el tutorial del aula</a></section>`;
}
function bindGestor() {
  document.querySelectorAll("[data-practice-mode]").forEach(button => {
    button.onclick = async () => {
      try {
        const mode = button.dataset.practiceMode;
        if (mode === "group") location.hash = "grupo";
        else if (mode === "local") await cloud.changeScope("@local");
        else if (cloud.accountEnabled || cloud.active) await cloud.changeScope("");
        else location.hash = "cuenta";
      } catch (err) { notify(err.message); }
    };
  });
  const select = $("#learning-route");
  select.onchange = () => {
    const r = learningRoutes[select.value];
    $("#route-result").innerHTML = r
      ? `<h3>Orden de trabajo orientativo</h3><ol>${r.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><a href="${r.module === "tgss" ? "#modulo/tgss" : "#modulo/" + r.module}">${r.module === "tgss" ? "Abrir prácticas TGSS" : r.module === "delta" ? "Abrir prácticas Delt@" : r.module === "cepross" ? "Abrir prácticas CEPROSS" : r.module === "red" ? "Abrir prácticas RED / SILTRA" : r.module === "sld" ? "Abrir prácticas SLD / Cotización" : "Abrir prácticas de Mutua"}</a><p class="muted">${availableModules.includes(r.module) ? "Práctica disponible." : "El mapa está disponible; el simulador de este módulo se programará en una fase posterior."}</p>`
      : "";
  };
}
function moduleView(id) {
  if (id === "mutua") {
    const list = cases.filter(c => c.group === "mutua");
    return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><h1>Mutua · Asistencia y prestaciones</h1><p>35 supuestos sobre asistencia, IT, revisión de altas, riesgo durante el embarazo y la lactancia, cuidado de menores y cese de actividad.</p></section>${metrics(list)}<section class="panel"><h2>Prepara el expediente</h2><p>Comprueba la cobertura, identifica la entidad competente y completa la actuación y los documentos o plazos. Los casos avanzados piden justificar tu decisión.</p><div class="actions"><a class="btn" href="#actividad/mutua">Explorar los 35 supuestos</a><a class="btn secondary" href="#caso/mutua-01">Empezar por el primero</a></div></section>`;
  }
  if (id === "tgss") return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><h1>TGSS · Encuadramiento</h1><p>Elige un trámite. Cada actividad contiene 35 expedientes ordenados por dificultad.</p></section>${groupCards()}`;
  if (id === "sld") return sldHomeView();
  if (id === "delta") return deltaHomeView();
  if (id === "cepross") return ceprossHomeView();
  if (id === "red") return redHomeView();
  const m = learningModules.find((m) => m.id === id);
  if (!m)
    return '<section class="panel"><h1>Módulo no encontrado</h1><a href="#escritorio">Volver al escritorio</a></section>';
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><h1>${m.title}</h1><span class="module-state">${m.status}</span></section><section class="panel"><h2>Qué se practicará</h2><p>${m.summary}</p><h3>Quién actúa</h3><p>${m.role}</p><h3>Competencias y límites</h3><p>${m.scope}</p><div class="notice">Este módulo presenta su diseño docente. Todavía no permite enviar formularios simulados ni registra progreso evaluable propio.</div>${m.sources ? `<h3>Fuentes de referencia</h3><ul>${m.sources.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${label} ↗</a></li>`).join("")}</ul>` : ""}<a class="btn" href="#modulo/tgss">Practicar en TGSS mientras tanto</a></section>`;
}

function sldHomeView() {
  const list = cases.filter((c) => c.group === "sld");
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><span class="eyebrow">MÓDULO 05 · COTIZACIÓN EMPRESARIAL</span><h1>SLD / Cotización</h1><p>35 expedientes para preparar, revisar, confirmar y gestionar la cotización de las empresas.</p></section>${metrics(list)}<div class="workspace"><section class="panel"><h2>El ciclo de cotización</h2><ol><li>Identificar CCC, período, plantilla y tramos.</li><li>Preparar bases y CRA; interpretar las respuestas.</li><li>Revisar DCL y RNT, confirmar y obtener RLC.</li><li>Gestionar pago, rectificaciones y complementarias.</li></ol><div class="actions"><a href="#actividad/sld" class="btn">Abrir los 35 supuestos →</a><a href="#caso/sld-01" class="btn secondary">Empezar por el caso 01</a></div></section><section class="panel"><h2>Datos, cálculos y decisiones</h2><p>Los ejercicios incorporan nóminas y datos ficticios, cálculos de bases y cuotas, incidencias por tramos y elección de L00, L02, L03, L13, L90 o L91.</p><p>Los cálculos indican el período y los parámetros que se utilizan. Revisa siempre los tipos, límites y reglas del año del supuesto.</p><p>Una liquidación recibida, calculada, confirmada e ingresada tiene estados distintos. El laboratorio permite practicar cada paso y revisar sus consecuencias.</p><a href="${sldDocsUrl}" target="_blank" rel="noopener">Manuales oficiales TGSS de SLD ↗</a></section></div>`;
}

function ceprossHomeView() {
  const list = cases.filter((c) => c.group === "cepross");
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><span class="eyebrow">MÓDULO 03 · LABORATORIO DISPONIBLE</span><h1>CEPROSS · Enfermedades profesionales</h1><p>35 supuestos progresivos para comunicar sospechas, preparar el parte, aportar datos de exposición, corregir incidencias y cerrar procesos.</p></section>${metrics(list)}<div class="workspace"><section class="panel"><h2>Qué vas a practicar</h2><ol><li>Distinguir quién transmite el parte y quién facilita la información.</li><li>Aplicar los plazos de diez, cinco y tres días hábiles.</li><li>Relacionar enfermedad, agente, actividad, puesto y exposición.</li><li>Diferenciar CEPROSS, PANOTRATSS e investigación preventiva.</li></ol><div class="actions"><a class="btn" href="#actividad/cepross">Abrir los 35 supuestos →</a><a class="btn secondary" href="#caso/cepross-01">Empezar por el caso 01</a></div></section><section class="panel"><h2>Reglas de uso</h2><p>El laboratorio reproduce un circuito docente y no se conecta con CEPROSS ni califica una contingencia real.</p><p><b>La entidad gestora o mutua elabora y transmite el parte.</b> La empresa o persona autónoma aporta la información que obre en su poder cuando se le requiera.</p><p>La sospecha comunicada por personal facultativo debe estudiarse: no equivale por sí sola a un diagnóstico profesional definitivo.</p><a href="https://www.boe.es/buscar/act.php?id=BOE-A-2007-186" target="_blank" rel="noopener">Orden TAS/1/2007 ↗</a></section></div>`;
}

function redHomeView() {
  const list = cases.filter((c) => c.group === "red-it");
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><span class="eyebrow">MÓDULO 04 · LABORATORIO DISPONIBLE</span><h1>RED / SILTRA · Incapacidad temporal</h1><p>35 supuestos progresivos para recibir FIE/FIER, transmitir datos económicos, interpretar incidencias y calcular la prestación.</p></section>${metrics(list)}<div class="workspace"><section class="panel"><h2>Qué vas a practicar</h2><ol><li>Distinguir FIE/FIER de FDI y del servicio IT Online.</li><li>Transmitir los datos económicos dentro de los tres días hábiles.</li><li>Resolver errores de identificación, puesto, funciones y cotización.</li><li>Calcular bases y cuantías en casos fechados en 2027.</li></ol><div class="actions"><a class="btn" href="#actividad/red-it">Abrir los 35 supuestos →</a><a class="btn secondary" href="#caso/red-01">Empezar por el caso 01</a></div></section><section class="panel"><h2>Reglas de uso</h2><p>El laboratorio reproduce un circuito docente: no se conecta con RED, SILTRA ni el INSS y no genera mensajes oficiales.</p><p><b>La persona trabajadora no entrega a la empresa una copia en papel.</b> En el supuesto ordinario la empresa recibe la información por FIE/FIER y transmite los datos económicos de la baja.</p><p>Los cálculos de 2027 incorporan la redacción del artículo 171 LGSS con efectos desde el 1 de diciembre de 2026.</p><a href="https://www.seg-social.es/wps/portal/wss/internet/FAQ/48581" target="_blank" rel="noopener">Preguntas frecuentes oficiales de IT ↗</a></section></div>`;
}

function deltaHomeView() {
  const list = cases.filter((c) => c.group === "delta");
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><span class="eyebrow">MÓDULO 02 · LABORATORIO DISPONIBLE</span><h1>Delt@ · Accidentes de trabajo</h1><p>35 supuestos progresivos para distinguir PAT, RATSB, relación de altas o fallecimientos y comunicación urgente.</p></section>${metrics(list)}<div class="workspace"><section class="panel"><h2>Qué vas a practicar</h2><ol><li>Elegir el documento ordinario según exista o no baja médica.</li><li>Detectar cuándo procede además la comunicación urgente.</li><li>Identificar el sujeto responsable y el plazo aplicable.</li><li>Corregir datos sobre lugar, actividad, desviación, contacto y agente material.</li></ol><div class="actions"><a class="btn" href="#actividad/delta">Abrir los 35 supuestos →</a><a class="btn secondary" href="#caso/delta-01">Empezar por el caso 01</a></div></section><section class="panel"><h2>Reglas de uso</h2><p>Los hechos ya califican el accidente cuando es necesario. El simulador enseña a preparar la notificación; no diagnostica, no resuelve controversias y no remite datos reales.</p><p><b>La comunicación urgente no sustituye al documento ordinario.</b> El accidente <i>in itinere</i> no genera por sí mismo comunicación urgente, aunque sea grave o mortal.</p><p>Sin cuenta, el progreso se conserva en este navegador. Con cuenta, se sincroniza y puede registrarse en un grupo docente.</p><a href="https://delta.mites.gob.es/Delta2Web/info/documentacion.html" target="_blank" rel="noopener">Documentación oficial Delt@ ↗</a></section></div>`;
}
function mobileHelpView() {
  return `<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><h1>El laboratorio, también en tu móvil</h1><p>La misma dirección y la misma cuenta en ordenador, iPhone, iPad y Android.</p></section><div class="workspace"><section class="panel"><img class="mobile-icon-demo" src="icons/laboratorio-mobile-v2.jpeg" alt="Icono del Laboratorio de Seguridad Social para la pantalla de inicio" /><h2>iPhone o iPad</h2><ol><li>Abre la dirección del aula en Safari.</li><li>Pulsa Compartir y busca <b>Añadir a pantalla de inicio</b>. Según tu versión, puede aparecer dentro de Más.</li><li>Confirma el nombre y pulsa Añadir.</li></ol><h2>Android</h2><ol><li>Abre el aula en Chrome.</li><li>En el menú del navegador, busca <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>, si aparece.</li><li>Confirma el acceso. Si no aparece la opción, puedes seguir usando la dirección desde el navegador.</li></ol><button type="button" id="native-install" hidden>Instalar el aula</button><p id="install-status" role="status"></p></section><section class="panel"><h2>Continuar desde otro dispositivo</h2><ol><li>Entra en <b>Mi cuenta y grupos</b> con la misma cuenta y activa tu espacio personal.</li><li>Comprueba que el borrador está sincronizado antes de cambiar de dispositivo.</li><li>Selecciona Práctica personal o tu grupo, según dónde quieras registrar la actividad.</li></ol><p>Sin cuenta, el progreso solo se conserva en ese navegador. El icono de inicio no transfiere por sí mismo el historial anónimo entre navegadores.</p><div class="notice">Necesitas conexión para acceder a la cuenta, sincronizar y entregar. El acceso desde el icono no ofrece un modo sin conexión ni almacena datos académicos en una caché de aplicación.</div><a href="#tutorial" class="btn secondary">Tutorial completo del laboratorio</a></section></div>`;
}
