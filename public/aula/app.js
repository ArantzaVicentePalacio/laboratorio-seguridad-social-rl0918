const $ = (s) => document.querySelector(s),
  KEY = "aulaTGSS-v1";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const levels = ["Inicial", "Intermedio", "Avanzado", "Síntesis"];
let state;
try {
  state = JSON.parse(localStorage.getItem(KEY));
  if (!state || !Array.isArray(state.history) || !state.drafts) throw Error();
} catch {
  state = { history: [], drafts: {} };
}
function save() {
  if (cloud.blocked) return;
  try {
    localStorage.setItem(cloud.key(), JSON.stringify(state));
    cloud.localWriteError = false;
  } catch {
    cloud.localWriteError = true;
  }
  cloud.status();
}
const completed = (id) =>
  state.history.some((h) => h.id === id && h.result === "Completado");
const doneCount = (list) => list.filter((c) => completed(c.id)).length;
let current,
  stage = 1,
  errors = [],
  receipt = "",
  filters = { level: "", status: "", query: "" },
  validationShown = false;
function metrics(list = cases) {
  const ids = new Set(list.map((c) => c.id));
  return `<div class="metrics"><div class="metric"><strong>${doneCount(list)}<small style="font-size:16px"> / ${list.length}</small></strong><span>Prácticas completadas</span></div><div class="metric"><strong>${state.history.filter((h) => ids.has(h.id) && h.result === "Incidencias").length}</strong><span>Intentos con incidencias</span></div><div class="metric"><strong>${Object.keys(state.drafts).filter((id) => ids.has(id)).length}</strong><span>Expedientes en curso</span></div></div>`;
}
function groupCards() {
  return `<div class="cards">${Object.entries(groups)
    .filter(
      ([id]) =>
        !["delta", "red-it", "cepross", "sld", "mutua"].includes(id) ||
        (location.hash === "#progreso" &&
          ["red-it", "cepross", "sld", "mutua"].includes(id)),
    )
    .map(
      ([id, title], i) =>
        `<article class="card"><div style="display:flex;justify-content:space-between"><span class="num">0${i + 1}</span><span class="tag">35 SUPUESTOS</span></div><h3>${title}</h3><p>De los datos esenciales a la resolución de expedientes con incidencias y documentos contradictorios.</p><progress aria-label="Progreso en ${title}" max="35" value="${doneCount(cases.filter((c) => c.group === id))}"></progress><div class="card-meta">${doneCount(cases.filter((c) => c.group === id))} / 35 completados · 4 niveles</div><a class="btn secondary" href="#actividad/${id}">Explorar prácticas <span style="float:right">↗</span></a></article>`,
    )
    .join("")}</div>`;
}
function caseCards(list) {
  return `<div class="cards">${list.map((c) => `<article class="card"><div style="display:flex;justify-content:space-between"><span class="num">${String(c.order).padStart(2, "0")}</span><span class="tag">${esc(c.level)}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p><div class="card-meta">${c.time} · ${completed(c.id) ? "✓ Completada" : state.drafts[c.id] ? "En curso" : "Pendiente"}</div><a class="btn secondary" href="#caso/${c.id}">${state.drafts[c.id] ? "Continuar" : "Abrir expediente"} ↗</a></article>`).join("")}</div>`;
}
function home() {
  const tgssCases = cases.filter(
    (c) => !["delta", "red-it", "cepross", "sld", "mutua"].includes(c.group),
  );
  return `<section class="hero"><div><span class="eyebrow">APRENDER HACIENDO · RL0918</span><h1>Del supuesto jurídico<br>al trámite administrativo.</h1><p>210 supuestos para practicar los actos de encuadramiento. Avanza de lo esencial a los expedientes complejos, corrige incidencias y revisa tu progreso.</p><a class="btn" href="#actividad/inscripcion">Comenzar itinerario →</a></div><div class="hero-art" aria-hidden="true"><div class="paper"><span class="eyebrow">EXPEDIENTE DOCENTE</span><strong>Actos de<br>encuadramiento</strong><i></i><i></i><i style="width:60%"></i><span class="tag">REVISAR → VALIDAR</span></div><div class="seal">✓</div></div></section>${metrics(tgssCases)}<div class="section-head"><h2>Seis itinerarios de práctica</h2><span class="muted">35 supuestos por actividad</span></div>${groupCards()}<div class="notice"><b>Aprendizaje progresivo.</b> Cada actividad reúne 10 prácticas iniciales, 10 intermedias, 10 avanzadas y 5 de síntesis. Puedes seguir el orden o elegir cualquier expediente. Los trámites son simulados y no se envían a la Administración.</div>`;
}
function activity(id) {
  const list = cases.filter((c) => c.group === id);
  const moduleBack =
    id === "mutua"
      ? ["#modulo/mutua", "Inicio del módulo Mutua"]
      : id === "delta"
      ? ["#modulo/delta", "Inicio del módulo Delt@"]
      : id === "red-it"
        ? ["#modulo/red", "Inicio del módulo RED / SILTRA"]
        : id === "cepross"
          ? ["#modulo/cepross", "Inicio del módulo CEPROSS"]
          : id === "sld"
            ? ["#modulo/sld", "Inicio del módulo SLD / Cotización"]
            : ["#modulo/tgss", "Inicio del módulo TGSS"];
  const placeholder =
    id === "mutua"
      ? "Asistencia, pago directo, riesgo, revisión…"
      : id === "delta"
      ? "PAT, in itinere, plazo…"
      : id === "red-it"
        ? "FIE, base, plazo, error…"
        : id === "cepross"
          ? "agente, exposición, plazo, parte…"
          : id === "sld"
            ? "L00, bases, tramos, RLC, CRA…"
            : "Jornada, identidad, sucesión…";
  return `<div class="actions"><a href="${moduleBack[0]}">← ${moduleBack[1]}</a></div><span class="eyebrow">ITINERARIO DE APRENDIZAJE · 35 SUPUESTOS</span><h1>${groups[id]}</h1><p class="muted">Recorre los casos del 01 al 35. Los niveles superiores incorporan más hechos, delimitación de registros y justificación escrita.</p>${metrics(list)}<div class="level-road">${levels.map((l) => `<div><b>${l}</b><span>${doneCount(list.filter((c) => c.level === l))} / ${list.filter((c) => c.level === l).length} completados</span></div>`).join("")}</div><section class="filters" aria-label="Filtros del itinerario"><div><label for="level">Dificultad</label><select id="level"><option value="">Todos los niveles</option>${levels.map((l) => `<option ${filters.level === l ? "selected" : ""}>${l}</option>`).join("")}</select></div><div><label for="statusfilter">Estado</label><select id="statusfilter"><option value="">Todos los estados</option>${["Pendiente", "En curso", "Completada"].map((v) => `<option ${filters.status === v ? "selected" : ""}>${v}</option>`).join("")}</select></div><div><label for="search">Buscar un supuesto</label><input id="search" type="search" placeholder="${placeholder}" value="${esc(filters.query)}"></div><button id="clear" class="secondary">Limpiar filtros</button></section><p id="results-count" class="muted" role="status"></p><div id="case-list"></div>`;
}
function filterCases() {
  const list = cases
    .filter((c) => c.group === location.hash.split("/")[1])
    .filter(
      (c) =>
        (!filters.level || c.level === filters.level) &&
        (!filters.query ||
          norm(c.title + " " + c.desc).includes(norm(filters.query))) &&
        (!filters.status ||
          (filters.status === "Completada"
            ? completed(c.id)
            : filters.status === "En curso"
              ? !!state.drafts[c.id]
              : !completed(c.id) && !state.drafts[c.id])),
    );
  $("#results-count").textContent =
    `${list.length} supuestos · ordenados de menor a mayor dificultad`;
  $("#case-list").innerHTML = list.length
    ? caseCards(list)
    : '<div class="notice">No hay prácticas con estos filtros. Prueba otro nivel o limpia la búsqueda.</div>';
}
function getDraft(c) {
  return state.drafts[c.id] || { act: "", values: {}, reflection: "" };
}
function capture() {
  if (!current || !$("#practice") || cloud.switching || cloud.blocked) return;
  const d = getDraft(current),
    form = $("#practice");
  if (form.elements.act) d.act = form.elements.act.value;
  for (const f of current.fields) d.values[f.id] = form.elements[f.id].value;
  if (form.elements.reflection) d.reflection = form.elements.reflection.value;
  state.drafts[current.id] = d;
  save();
  cloud.schedule(current.id);
  if (validationShown) {
    errors = assess(current, d);
    refreshFeedback();
  }
}
function inputField(f, d) {
  const numeric =
    f.type === "number"
      ? `min="${f.min ?? 0}" max="${f.max ?? 100}" step="${f.step ?? "any"}"`
      : "";
  return `<label for="${f.id}">${esc(f.label)}</label>${f.type === "select" ? `<select id="${f.id}" name="${f.id}" required><option value="">Selecciona una opción</option>${f.options.map((v) => `<option value="${esc(v)}" ${d.values[f.id] === v ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>` : `<input id="${f.id}" name="${f.id}" type="${f.type}" value="${esc(d.values[f.id] || "")}" ${numeric} required>`}`;
}
function legalReference(r) {
  return `<li><span class="tag">${esc(r.kind)}</span><p><a target="_blank" rel="noopener" href="${esc(r.url)}"><b>${esc(r.label)} · ${esc(r.article)}</b> ↗</a></p><p>${esc(r.rule)}</p>${r.qualification ? `<small class="muted">${esc(r.qualification)}</small>` : ""}</li>`;
}
function legalOrientation(c) {
  const law = c.legal;
  return `<section class="legal-orientation" aria-label="Orientación y fundamento jurídico"><h3>Aplicación al supuesto</h3><p>${esc(law.application)}</p><h3>Norma aplicable y regla jurídica</h3><ul class="legal-refs">${law.references
    .filter((r) => r.kind === "Norma")
    .map(legalReference)
    .join("")}</ul>${
    law.references.some((r) => r.kind === "Guía oficial")
      ? `<h3>Documentación técnica oficial</h3><ul class="legal-refs">${law.references
          .filter((r) => r.kind === "Guía oficial")
          .map(legalReference)
          .join("")}</ul>`
      : ""
  }<h3>Jurisprudencia</h3>${law.judgments.length ? law.judgments.map((j) => `<article class="judgment"><p><a target="_blank" rel="noopener" href="${esc(j.url)}"><b>${esc(j.label)}</b> ↗</a></p><p><b>Criterio:</b> ${esc(j.doctrine)}</p><p><b>Relación con la práctica:</b> ${esc(j.application)}</p><p class="judgment-limit"><b>Límites de aplicación:</b> ${esc(j.limits)}</p><small class="muted">Fuente: ${esc(j.source)}.</small></article>`).join("") : '<p class="muted">Esta ficha no incorpora una sentencia específica. La solución se fundamenta en los preceptos indicados; esto no significa que no exista jurisprudencia sobre la materia.</p>'}<small class="muted">Fuentes revisadas: ${esc(law.reviewed)}. Explicaciones docentes, no transcripciones literales. Comprueba la redacción aplicable a la fecha de los hechos.</small></section>`;
}
function sourceLinks(c) {
  return `<details class="source-links"><summary>Preceptos y fuentes de este supuesto</summary><ul>${c.legal.references.map((r) => `<li><a target="_blank" rel="noopener" href="${esc(r.url)}">${esc(r.label)} · ${esc(r.article)}</a> <small>(${esc(r.kind)})</small></li>`).join("")}</ul><small>En «Ver orientación» encontrarás la regla, su aplicación a los hechos y la jurisprudencia incorporada a esta ficha.</small></details>`;
}

function caseView() {
  const c = current,
    d = getDraft(c),
    facts =
      c.evidence ||
      c.fields
        .filter((f) => !f.acceptedValues)
        .map((f) => ({ label: f.label, value: f.value }));
  return `<div class="actions"><a href="#actividad/${c.group}">← ${groups[c.group]}</a></div><span class="eyebrow">SUPUESTO ${String(c.order).padStart(2, "0")} / 35 · ${c.level}</span><h1>${esc(c.title)}</h1><div class="steps"><span class="${stage === 1 ? "tag" : ""}">01 · Datos e incidencias</span><span class="${stage === 2 ? "tag" : ""}">02 · Revisión</span><span class="${stage === 3 ? "tag" : ""}">03 · Resultado docente</span></div><div class="workspace"><section class="panel"><span class="eyebrow">EL SUPUESTO</span><h2>Tu expediente de trabajo</h2><p>${esc(c.story)}</p><span class="tag">${esc(c.route)}</span><ul class="facts">${facts.map((f) => `<li><b>${esc(f.label)}</b>${esc(f.value)}</li>`).join("")}</ul><div class="notice"><b>Encargo de práctica</b><br>${esc(c.incident)}</div>${sourceLinks(c)}<small class="muted">Datos y referencias ficticios. No se comprueba su existencia en ninguna Administración. La práctica no produce efectos administrativos reales.</small></section><section class="panel" id="formpanel">${stage === 1 ? `<span class="eyebrow">FICHA OPERATIVA SIMULADA</span><h2>Prepara la actuación</h2><p class="muted">Introduce los datos, resuelve la incidencia y valida la ficha. El borrador se guarda al escribir.</p><form id="practice" novalidate>${!c.evidence ? `<label for="act">Actuación que corresponde</label><select id="act" name="act"><option value="">Selecciona una actuación</option>${originalCases.map((x) => `<option ${d.act === x.act ? "selected" : ""}>${x.act}</option>`).join("")}</select>` : ""}${c.fields.map((f) => inputField(f, d)).join("")}${c.reflection ? `<label for="reflection">Justificación y orden de actuaciones</label><textarea id="reflection" name="reflection" rows="5" placeholder="Explica qué dato o hecho resulta decisivo, qué debes corregir y qué harías después.">${esc(d.reflection || "")}</textarea><small class="muted">Se conserva para tu revisión o la de tu docente. La aplicación comprueba que la has cumplimentado; no evalúa jurídicamente el texto libre.</small>` : ""}<div id="feedback" aria-live="polite">${feedbackHTML()}</div><div class="actions"><button type="submit">Validar y revisar →</button><button type="button" class="secondary" id="hint" aria-expanded="false" aria-controls="hinttext">Ver orientación</button></div><div id="hinttext" hidden></div></form>` : stage === 2 ? `<span class="eyebrow">FICHA VALIDADA</span><h2>Revisa tu propuesta</h2><ul class="facts">${c.fields.map((f) => `<li><b>${esc(f.label)}</b>${esc(d.values[f.id])}</li>`).join("")}</ul>${c.reflection ? `<h3>Tu justificación</h3><p style="white-space:pre-wrap">${esc(d.reflection)}</p><small>Texto conservado sin calificación automática.</small>` : ""}<label><input style="width:auto" type="checkbox" id="confirm"> He revisado los datos y la actuación propuesta.</label><p id="confirmerr" role="status"></p><div class="actions"><button id="submit">Registrar práctica</button><button class="secondary" id="back">Editar datos</button></div>` : `<div class="success"><span class="eyebrow">PRÁCTICA COMPLETADA</span><h2>Resolución registrada ✓</h2><p>La ficha coincide con la solución prevista del supuesto.</p><small>Referencia docente: ${esc(receipt)}</small></div><h3>Explicación y fundamento jurídico</h3>${legalOrientation(c)}<div class="notice">Este resultado acredita una práctica docente y no produce efectos administrativos.</div><div class="actions"><button id="repeat">Repetir práctica</button><a class="btn secondary" href="#progreso">Mi progreso</a></div>${c.order < 35 ? `<a href="#caso/${cases.find((x) => x.group === c.group && x.order === c.order + 1).id}">Siguiente supuesto del itinerario →</a>` : `<a href="${{ delta: "#modulo/delta", "red-it": "#modulo/red", cepross: "#modulo/cepross", sld: "#modulo/sld" }[c.group] || "#practicas"}">Elegir otra actividad →</a>`}`}</section></div>`;
}
const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
function canonical(f, value) {
  const v = String(value ?? "").trim();
  if (f.type === "select" || f.type === "date") return v;
  if (f.type === "email" || f.id === "correo") return v.toLowerCase();
  if (["nif", "dni", "nuss", "ccc"].includes(f.id))
    return v.toUpperCase().replace(/[\s\-/]/g, "");
  if (f.id === "referencia") return v.toUpperCase().replace(/\s/g, "");
  // Admite SL / S.L. / S. L., pero conserva las palabras del nombre y su forma jurídica.
  return norm(v.replace(/,/g, " "))
    .replace(/\bsociedad limitada\b/g, "sl")
    .replace(/\bsociedad anonima\b/g, "sa")
    .replace(/\bs\s+l\b/g, "sl")
    .replace(/\bs\s+a\b/g, "sa");
}
function assess(c, d) {
  const e = [];
  if (!c.evidence && d.act !== c.act)
    e.push("Actuación que corresponde: selecciona «" + c.act + "». " + c.why);
  for (const f of c.fields) {
    const v = String(d.values[f.id] ?? "").trim();
    if (!v) e.push(f.label + ": completa este campo.");
    else if (
      f.type === "number"
        ? Number(v.replace(",", ".")) !== Number(f.value)
        : !(f.acceptedValues || [f.value]).some(
            (allowed) => canonical(f, v) === canonical(f, allowed),
          )
    ) {
      const help =
        f.type === "select"
          ? f.feedback || "Revisa la decisión según los hechos del expediente."
          : "En este supuesto debe constar «" +
            f.value +
            "». Se ha leído «" +
            v +
            "».";
      e.push(f.label + ": " + help);
    }
  }
  const cv = c.coverage,
    vals = d.values || {};
  if (
    cv?.regime === "rg" &&
    vals[cv.cp] &&
    vals[cv.it] &&
    vals[cv.it] !== "INSS" &&
    vals[cv.it] !== vals[cv.cp]
  )
    e.push(
      "Cobertura incoherente: para la IT común elige INSS o la misma mutua que protege las contingencias profesionales (art. 83.1.a LGSS).",
    );
  if (
    cv?.regime === "reta" &&
    cv.fields.every((id) => vals[id]) &&
    new Set(cv.fields.map((id) => vals[id])).size !== 1
  )
    e.push(
      "RETA ordinario: contingencias profesionales, IT y cese de actividad deben formalizarse con una misma mutua (art. 83.1.b LGSS).",
    );
  if (
    cv?.regime === "province" &&
    cv.fields.every((id) => vals[id]) &&
    new Set(cv.fields.map((id) => vals[id])).size !== 1
  )
    e.push(
      "Centros de la misma provincia: si optas por una mutua, debe proteger en ella a todos los trabajadores de esos centros (art. 83.1.a LGSS).",
    );
  if (c.reflection && String(d.reflection || "").trim().length < 30)
    e.push(
      "Justificación: añade al menos 30 caracteres. Se guardará sin evaluar automáticamente su contenido jurídico.",
    );
  return e;
}
function feedbackHTML() {
  return errors.length
    ? "<p><b>Quedan " +
        errors.length +
        " campos o decisiones por revisar:</b></p>" +
        errors.map((e) => '<div class="error">' + esc(e) + "</div>").join("")
    : validationShown
      ? '<p class="success">Las correcciones están guardadas. Pulsa «Validar y revisar» para continuar.</p>'
      : "";
}
function refreshFeedback() {
  if (!$("#feedback")) return;
  $("#feedback").innerHTML = feedbackHTML();
  for (const f of current.fields) {
    const el = document.getElementById(f.id);
    if (el)
      el.setAttribute(
        "aria-invalid",
        String(errors.some((e) => e.startsWith(f.label + ":"))),
      );
  }
}

function record(result, details) {
  const d = getDraft(current);
  state.history.unshift({
    id: current.id,
    date: new Date().toISOString(),
    result,
    details,
    answers: { ...d.values },
    reflection: d.reflection || "",
  });
  save();
}
function paintCase() {
  $("#app").innerHTML = caseView();
  const modeNote = document.createElement("p");
  modeNote.className = "practice-destination";
  modeNote.textContent =
    cloud.active && cloud.scope
      ? "Destino de esta práctica: grupo «" +
        (cloud.memberships.find((m) => m.id === cloud.scope)?.name ||
          cloud.scope) +
        "». La docente podrá revisarla."
      : cloud.active
        ? "Destino de esta práctica: tu cuenta personal. No se comparte con la docente."
        : "Destino de esta práctica: este navegador. No se sincroniza entre dispositivos.";
  $("#formpanel").prepend(modeNote);
  if (stage === 1) {
    if (cloud.blocked || cloud.switching) {
      $("#practice")
        .querySelectorAll("input,select,textarea,button")
        .forEach((n) => (n.disabled = true));
    }
    if (cloud.active && cloud.readOnly()) {
      const form = $("#practice");
      form.insertAdjacentHTML(
        "afterbegin",
        '<div class="notice">Este grupo está cerrado. Puedes consultar el expediente y tu historial. Para seguir practicando, selecciona Cuenta personal en la consola.</div>',
      );
      form
        .querySelectorAll("input,select,textarea,button[type=submit]")
        .forEach((n) => (n.disabled = true));
    }
    refreshFeedback();
    $("#practice").addEventListener("input", capture);
    $("#practice").addEventListener("change", capture);
    $("#practice").onsubmit = async (e) => {
      e.preventDefault();
      if (cloud.blocked) {
        notify("Recarga para comprobar tu cuenta antes de registrar.");
        return;
      }
      capture();
      const activeCaseId = current.id;
      validationShown = true;
      const btn = e.submitter;
      btn.disabled = true;
      try {
        if (cloud.active) {
          const r = await cloud.attempt("validate", current, getDraft(current));
          errors = r.errors;
        } else {
          errors = assess(current, getDraft(current));
          if (errors.length) record("Incidencias", errors);
        }
        if (location.hash !== "#caso/" + activeCaseId) return;
        if (!errors.length) stage = 2;
        paintCase();
        $("#formpanel").scrollIntoView({ block: "start", behavior: "smooth" });
      } catch (err) {
        notify(err.message, cloud.conflict);
        btn.disabled = false;
      }
    };
    $("#hint").onclick = async () => {
      const panel = $("#hinttext"),
        opened = panel.hidden;
      panel.hidden = !opened;
      $("#hint").setAttribute("aria-expanded", String(opened));
      $("#hint").textContent = opened
        ? "Ocultar orientación"
        : "Ver orientación";
      if (opened) {
        panel.innerHTML = legalOrientation(current);
        try {
          await cloud.hint(current);
        } catch (err) {
          notify(
            "La orientación se ha mostrado, pero no se ha podido confirmar el registro de su consulta: " +
              err.message,
          );
        }
      }
    };
  }
  if (stage === 2) {
    $("#back").onclick = () => {
      stage = 1;
      paintCase();
    };
    $("#submit").onclick = async () => {
      if (cloud.blocked || cloud.switching) {
        notify(
          "Espera a que se verifique el espacio antes de registrar la práctica.",
        );
        return;
      }
      if (!$("#confirm").checked) {
        $("#confirmerr").textContent =
          "Confirma la revisión para registrar la práctica.";
        return;
      }
      const activeCaseId = current.id;
      const btn = $("#submit");
      btn.disabled = true;
      try {
        if (cloud.active) {
          const r = await cloud.attempt("complete", current, getDraft(current));
          receipt = r.event.eventId;
        } else {
          receipt = "DOC-" + Date.now();
          record("Completado", [current.why]);
        }
        delete state.drafts[activeCaseId];
        delete cloud.versions[activeCaseId];
        save();
        if (location.hash !== "#caso/" + activeCaseId) return;
        stage = 3;
        paintCase();
      } catch (err) {
        notify(err.message, cloud.conflict);
        btn.disabled = false;
      }
    };
  }
  if (stage === 3)
    $("#repeat").onclick = () => {
      stage = 1;
      errors = [];
      validationShown = false;
      paintCase();
    };
}

function progressView() {
  const deltaList = cases.filter((c) => c.group === "delta");
  return `<section style="padding:35px 0"><span class="eyebrow">APRENDIZAJE Y REVISIÓN</span><h1>Mi progreso</h1><p class="muted">${cloud.active ? (cloud.scope ? "Este historial pertenece al aula seleccionada y es visible para su docente. La práctica personal se conserva por separado." : "Historial personal sincronizado con tu cuenta. No se comparte con los grupos docentes.") : "Práctica anónima: historial guardado en este navegador. Entra en Mi cuenta para activar el progreso entre dispositivos."}</p></section>${metrics()}<section class="panel"><div class="section-head"><div><span class="eyebrow">MÓDULO DELT@</span><h2>Accidentes de trabajo</h2></div><strong>${doneCount(deltaList)} / 35</strong></div><progress aria-label="Progreso Delt@" max="35" value="${doneCount(deltaList)}"></progress><div class="actions"><a class="btn secondary" href="#actividad/delta">Continuar en Delt@</a></div></section>${groupCards()}<div class="section-head"><h2>Historial de intentos</h2><button class="secondary" id="export">Exportar progreso</button></div>${
    state.history.length
      ? `<div style="overflow:auto"><table><thead><tr><th>Fecha</th><th>Expediente</th><th>Resultado y revisión</th></tr></thead><tbody>${state.history
          .map(
            (h) =>
              `<tr><td>${new Date(h.date).toLocaleString("es-ES")}</td><td><a href="#caso/${esc(h.id)}">${esc(cases.find((c) => c.id === h.id)?.title || h.id)}</a></td><td><b>${esc(h.result)}</b>${h.origin === "imported" ? '<small class="import-tag">Importado · sin verificar</small>' : ""}<details><summary>Ver ficha y comentarios</summary>${Object.entries(
                h.answers || {},
              )
                .map(
                  ([k, v]) =>
                    `<p><b>${esc(cases.find((c) => c.id === h.id)?.fields.find((f) => f.id === k)?.label || k)}:</b> ${esc(v)}</p>`,
                )
                .join(
                  "",
                )}${(h.details || []).map((e) => `<p>${esc(e)}</p>`).join("")}${h.feedback ? `<h4>Comentario de tu docente</h4><p style="white-space:pre-wrap">${esc(h.feedback)}</p>` : ""}${h.reflection ? `<h4>Justificación conservada, sin calificación automática</h4><p style="white-space:pre-wrap">${esc(h.reflection)}</p>` : ""}</details></td></tr>`,
          )
          .join("")}</tbody></table></div>`
      : '<div class="notice">Aún no has validado ningún expediente. Elige una actividad para empezar.</div>'
  }`;
}
function guide() {
  return `<section style="padding:35px 0"><span class="eyebrow">ANTES DE EMPEZAR</span><h1>Guía del laboratorio</h1></section><div class="workspace"><section class="panel"><h2>210 prácticas progresivas</h2><p>Cada una de las seis actividades incluye 35 supuestos con hechos e incidencias propios. El orden recomendado es:</p><ol><li><b>Inicial · 01–10:</b> identidad, datos básicos y distinción de actuaciones.</li><li><b>Intermedio · 11–20:</b> documentación incompleta, cálculos y corrección de discordancias.</li><li><b>Avanzado · 21–30:</b> continuidad de relaciones, delimitación de registros y justificación escrita.</li><li><b>Síntesis · 31–35:</b> varios errores o actuaciones encadenadas.</li></ol><p>Puedes acceder libremente a cualquier nivel. Usa los filtros de dificultad, estado y búsqueda dentro de cada actividad.</p><h3>Cómo se corrige</h3><p>La validación contrasta los campos y la gestión seleccionada con la solución preparada. «Ver orientación» muestra la norma, el precepto y su aplicación al supuesto. Las sentencias incorporadas incluyen identificación, criterio, fuente verificable y límites de aplicación. Las guías de TGSS se identifican como documentación operativa, diferenciada de las normas. La justificación escrita se guarda para revisión, sin evaluación jurídica automática. Algunos casos se resuelven preparando una consulta o subsanación, no cursando un movimiento.</p><p>Los seis expedientes iniciales se mantienen como primeras prácticas; sus resultados anteriores siguen disponibles.</p></section><section class="panel"><h2>Fuentes y alcance</h2><p>Los formularios son simplificaciones docentes. Los identificadores y documentos son ficticios. No hay conexión con TGSS ni asesoramiento automático para trámites reales.</p><ul><li><a href="https://www.boe.es/buscar/act.php?id=BOE-A-1996-4447" target="_blank" rel="noopener">RD 84/1996 · Inscripción, afiliación y encuadramiento</a></li><li><a href="https://www.boe.es/buscar/doc.php?id=BOE-A-2026-16557" target="_blank" rel="noopener">RD 643/2026 · Modificación del art. 32.3</a></li><li><a href="https://portal.seg-social.gob.es/" target="_blank" rel="noopener">IMPORT@SS · Servicios personales</a></li></ul><p>Revisión de fuentes: 13/11/2026. No se aplica un plazo único a todos los trámites. Deben distinguirse las variaciones empresariales, las de afiliación y las de relaciones laborales, así como los procedimientos especiales.</p><h3>Elegir la entidad de cobertura</h3><p>Las fichas de inscripción y cambio de cobertura distinguen el Régimen General empresarial y el RETA ordinario. En la empresa, la prestación económica de IT común puede quedar en el INSS; si se confía a una mutua, debe ser la misma que cubre las contingencias profesionales. En el RETA ordinario, profesionales, IT y cese de actividad se formalizan con una misma mutua. Los desplegables permiten proponer opciones y la validación explica las combinaciones incompatibles. A y B son mutuas ficticias para practicar, sin número oficial.</p><p>Estas reglas se limitan al régimen y la acción protectora indicados. No significan que toda prestación sea gestionada por una mutua. El Régimen del Mar tiene reglas propias y la entidad gestora correspondiente es el ISM, no una sustitución automática por INSS. Consulta el art. 83.1 LGSS y el art. 14 del RD 84/1996 en la orientación de cada ficha.</p><h3>Conservación del progreso</h3><p>Sin cuenta, el progreso se conserva en este navegador. Con el guardado personal activado, se sincroniza con el servidor. Los grupos requieren aceptación de la docente y conservan su propia actividad, separada del historial personal. Puedes exportar una copia desde Mi progreso. Consulta Mi cuenta para cambiar de espacio.</p><p>El banco funciona con reglas preparadas; no necesita un agente de IA para corregir los campos.</p></section></div>`;
}
function fullGuide() {
  return guide()
    .replace(
      "210 prácticas progresivas",
      `${cases.length} prácticas progresivas en cinco laboratorios`,
    )
    .replace(
      "Cada una de las seis actividades incluye 35 supuestos con hechos e incidencias propios.",
      "TGSS reúne seis actividades de 35 supuestos; Delt@, CEPROSS, RED / SILTRA y SLD / Cotización añaden cuatro itinerarios de 35 casos.",
    )
    .replace(
      "No hay conexión con TGSS ni asesoramiento automático para trámites reales.",
      "No hay conexión con TGSS, Delt@, CEPROSS, RED, SILTRA, SLD ni otra Administración.",
    )
    .replace(
      "<h3>Conservación del progreso</h3>",
      "<h3>SLD / Cotización empresarial</h3><p>Los 35 expedientes de cotización recorren bases, tramos, L00, CRA, revisión de DCL y RNT, confirmación, RLC, pago, rectificación y complementarias. Cada cálculo identifica su período y parámetros; los tipos de 2026 no se trasladan automáticamente a otro año.</p><h3>CEPROSS y enfermedad profesional</h3><p>El laboratorio CEPROSS diferencia la comunicación de sospecha, el parte electrónico, la aportación empresarial de datos, los plazos de tramitación y la investigación preventiva. No diagnostica ni califica automáticamente la contingencia.</p><h3>RED / SILTRA e incapacidad temporal</h3><p>El laboratorio RED / SILTRA distingue la información que recibe la empresa por FIE/FIER de los datos económicos que transmite por FDI o IT Online. Los cálculos fechados en 2027 aplican la redacción del artículo 171 LGSS con efectos desde el 1 de diciembre de 2026.</p><h3>Conservación del progreso</h3>",
    );
}
function route() {
  const hash = location.hash || "#escritorio";
  if (["#inicio", "#practicas"].includes(hash)) {
    location.replace("#escritorio");
    return;
  }
  if (typeof closeMobileMenu === "function") closeMobileMenu();
  if (
    typeof assessmentUI !== "undefined" &&
    assessmentUI.dirty &&
    hash !== "#entrega/" + assessmentUI.id
  ) {
    clearTimeout(assessmentUI.timer);
    saveAssignment().catch(() => {});
  }
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle(
        "active",
        hash === a.getAttribute("href") ||
          (a.getAttribute("href") === "#practicas" &&
            hash.startsWith("#actividad/")),
      ),
    );
  if (hash === "#escritorio") {
    $("#app").innerHTML = gestorView();
    bindGestor();
  } else if (hash === "#movil") {
    $("#app").innerHTML = mobileHelpView();
    bindMobileHelp();
  } else if (hash.startsWith("#modulo/")) {
    $("#app").innerHTML = moduleView(hash.split("/")[1]);
  } else if (hash === "#entregas") {
    studentActivities();
  } else if (hash.startsWith("#entrega/")) {
    openStudentActivity(hash.split("/")[1]);
  } else if (hash.startsWith("#crear-actividad/")) {
    editActivity(hash.split("/")[1]);
  } else if (hash.startsWith("#editar-actividad/")) {
    editActivity("", hash.split("/")[1]);
  } else if (hash.startsWith("#corregir/")) {
    correctionView(hash.split("/")[1]);
  } else if (hash === "#tutorial") {
    $("#app").innerHTML = tutorialView();
    bindTutorial();
  } else if (hash === "#grupo") {
    $("#app").innerHTML = groupAccessView();
    bindAccount();
    bindGroupAccess();
  } else if (hash === "#cuenta") {
    $("#app").innerHTML = accountView();
    bindAccount();
  } else if (hash === "#privacidad") {
    $("#app").innerHTML = privacyView();
  } else if (hash === "#docencia") {
    teacherView();
  } else if (hash.startsWith("#caso/")) {
    current = cases.find((c) => c.id === hash.split("/")[1]);
    if (!current) {
      location.hash = "practicas";
      return;
    }
    stage = 1;
    errors = [];
    validationShown = false;
    paintCase();
  } else if (hash.startsWith("#actividad/")) {
    const id = hash.split("/")[1];
    if (!groups[id]) {
      location.hash = "practicas";
      return;
    }
    $("#app").innerHTML = activity(id);
    for (const selector of ["#level", "#statusfilter", "#search"])
      $(selector).addEventListener(
        selector === "#search" ? "input" : "change",
        () => {
          filters = {
            level: $("#level").value,
            status: $("#statusfilter").value,
            query: $("#search").value,
          };
          filterCases();
        },
      );
    $("#clear").onclick = () => {
      ((filters = { level: "", status: "", query: "" }),
        (validationShown = false));
      route();
    };
    filterCases();
  } else if (hash === "#progreso") {
    $("#app").innerHTML = progressView();
    $("#export").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
          type: "application/json",
        }),
        u = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = u;
      a.download = "progreso-aula-tgss.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 1000);
    };
  } else
    $("#app").innerHTML = hash === "#guia" ? fullGuide() : gestorView();
  cloud.draw();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
$("#app").innerHTML =
  '<section class="panel"><p>Comprobando acceso y cargando tu espacio…</p></section>';
cloud.boot();
