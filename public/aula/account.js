const cloud = {
  user: null,
  active: false,
  isTeacher: false,
  scope: "",
  memberships: [],
  versions: {},
  dirty: new Set(),
  timer: null,
  saving: null,
  conflict: false,
  lastError: "",
  ready: false,
  switching: false,
  blocked: false,
  localWriteError: false,
  key() {
    return this.active
      ? "aulaTGSS-account-" + this.user.id + "-" + (this.scope || "personal")
      : "aulaTGSS-v1";
  },
  async boot() {
    try {
      const s = await api("session");
      this.user = s.user;
      this.accountEnabled = s.active;
      const preferred = sessionStorage.getItem("lab-mode-" + (s.user?.id || ""));
      this.active = s.active && preferred !== "@local";
      if (this.active && s.groups?.some(g => g.id === preferred && g.status === "approved")) this.scope = preferred;
      this.isTeacher = s.teacher;
      this.memberships = s.groups || [];
      if (this.active) {
        state = { history: [], drafts: {} };
        await this.load();
      }
    } catch (e) {
      this.lastError = e.message;
      state = { history: [], drafts: {} };
      this.blocked = true;
    }
    this.ready = true;
    this.draw();
    route();
    if (this.blocked)
      notify(
        "No se ha podido comprobar tu cuenta. Recarga para guardar con seguridad. Puedes consultar las prácticas.",
      );
  },
  async load(targetScope = this.scope) {
    const p = await api("progress?scope=" + encodeURIComponent(targetScope));
    if (!Array.isArray(p.history) || !p.drafts || typeof p.drafts !== "object")
      throw Error(
        "No se ha recibido un historial válido. Se conserva el espacio anterior.",
      );
    this.active = true;
    this.scope = targetScope;
    state = { history: p.history, drafts: p.drafts };
    this.versions = Object.fromEntries(
      Object.entries(p.drafts).map(([id, d]) => [id, d.version]),
    );
    this.dirty.clear();
    this.conflict = false;
    this.lastError = "";
    save();
  },
  draw() {
    const strip = document.getElementById("account-strip");
    if (!strip) return;
    const mode = this.mode();
    const labels = {
      local: "Práctica local",
      personal: "Cuenta personal",
      group: "Grupo docente",
      assignment: "Entrega docente",
      unknown: "Acceso sin verificar",
    };
    const captions = {
      local: "Solo en este navegador",
      personal: "Progreso privado entre dispositivos",
      group: mode.title + (this.readOnly() ? " · Solo consulta" : " · Visible para la docente"),
      assignment: mode.groupName,
      unknown: "Recarga para verificar el acceso",
    };
    strip.className = "practice-bar";
    strip.hidden = ["", "#escritorio", "#inicio", "#practicas"].includes(location.hash);
    strip.setAttribute("aria-label", "Modalidad de práctica");
    strip.innerHTML = `<span><strong>${esc(labels[mode.kind])}</strong> · ${esc(captions[mode.kind])}</span><a href="#escritorio">${mode.kind === "assignment" ? "Volver a la consola" : "Cambiar modalidad"}</a>`;
    document.getElementById("teacher-link").hidden = !this.isTeacher;
    this.status();
  },
  mode() {
    if (this.blocked)
      return {
        kind: "unknown",
        label: "MODO SIN VERIFICAR",
        title: "No se ha podido comprobar tu espacio",
        detail:
          "Recarga para verificar la cuenta y el destino del progreso antes de registrar nuevas prácticas.",
        visibility: "Registro bloqueado hasta comprobar el acceso.",
      };
    if (
      typeof assessmentUI !== "undefined" &&
      location.hash === "#entrega/" + assessmentUI.id &&
      assessmentUI.record
    ) {
      const r = assessmentUI.record;
      const groupName =
        r.groupName ||
        r.activity.group_name ||
        this.memberships.find((m) => m.id === r.activity.group_id)?.name ||
        "grupo de la actividad";
      return {
        kind: "assignment",
        label: "ENTREGA DOCENTE",
        title: r.activity.title,
        groupName,
        detail:
          "Esta actividad se guarda en el grupo «" +
          groupName +
          "». Tiene borrador y entrega propios.",
        visibility:
          "La docente puede revisar lo que entregues. El selector de práctica libre no cambia su destino.",
      };
    }
    if (!this.active)
      return {
        kind: "local",
        label: "PRÁCTICA LOCAL",
        title: "Solo en este navegador",
        detail: this.user
          ? (this.accountEnabled ? "Has elegido practicar en este navegador. Puedes cambiar la modalidad desde la consola." : "Has iniciado sesión, pero aún no has activado el guardado de cuenta.")
          : "Tu progreso se conserva en este navegador y dispositivo. Para continuar en otro dispositivo necesitas activar una cuenta.",
        visibility: "Esta práctica no se envía al seguimiento docente.",
      };
    if (!this.scope)
      return {
        kind: "personal",
        label: "CUENTA PERSONAL",
        title: "Tu práctica privada",
        detail:
          "Progreso guardado con tu cuenta. Entra con la misma cuenta para continuar desde otro dispositivo.",
        visibility:
          "No se comparte con tus grupos ni aparece en el panel docente.",
      };
    const group = this.memberships.find(
      (m) => m.id === this.scope && m.status === "approved",
    );
    return {
      kind: "group",
      label: group?.closed ? "GRUPO DOCENTE · CERRADO" : "GRUPO DOCENTE",
      title: group?.name || "Grupo seleccionado",
      detail: group?.closed
        ? "Historial de grupo en consulta. Cambia a Cuenta personal para seguir practicando."
        : "Los nuevos intentos, respuestas y orientaciones consultadas se registran en este grupo.",
      visibility:
        "Visible para la docente del grupo. Tu historial personal y el de otros grupos se conservan por separado.",
    };
  },
  async changeScope(next) {
    if (this.inflight || this.switching)
      throw Error("Espera a que termine el registro o el cambio de espacio.");
    if (this.blocked)
      throw Error(
        "Recarga para comprobar tu cuenta antes de cambiar de espacio.",
      );
    if (
      next && next !== "@local" &&
      !this.memberships.some((m) => m.id === next && m.status === "approved")
    )
      throw Error("Este grupo todavía no está aceptado para tu cuenta.");
    if ((this.active && next === this.scope) || (!this.active && next === "@local")) {
      this.draw();
      return;
    }
    this.switching = true;
    this.draw();
    document
      .querySelectorAll(
        "#practice input,#practice select,#practice textarea,#practice button",
      )
      .forEach((n) => (n.disabled = true));
    try {
      try {
        await this.flush();
      } catch (error) {
        if (!error.message.includes("grupo está cerrado")) throw error;
        downloadBlob(
          new Blob([JSON.stringify(state, null, 2)], {
            type: "application/json",
          }),
          "borrador-grupo-cerrado.json",
        );
        this.dirty.clear();
        this.lastError = "";
        this.conflict = false;
      }
      if (next === "@local") {
        const local = JSON.parse(localStorage.getItem("aulaTGSS-v1") || '{"history":[],"drafts":{}}');
        if (!Array.isArray(local.history) || !local.drafts) throw Error("No se ha podido recuperar el historial local.");
        this.active = false;
        this.scope = "";
        this.versions = {};
        this.lastError = "";
        this.conflict = false;
        state = local;
      } else await this.load(next);
      try { sessionStorage.setItem("lab-mode-" + this.user.id, next); } catch {}
      const notice = $("#sync-notice");
      if (notice) notice.hidden = true;
    } finally {
      this.switching = false;
      this.draw();
      route();
    }
  },
  status() {
    const node = $(".status");
    if (!node) return;
    const assignment = this.mode().kind === "assignment";
    const text = this.blocked
      ? "⚠ Acceso sin verificar"
      : this.switching
        ? "◌ Cambiando de espacio…"
        : assignment
          ? "Consulta el estado en la entrega"
          : this.localWriteError
            ? "⚠ Guardado local no disponible"
            : this.conflict
              ? "⚠ Conflicto entre dispositivos"
              : this.lastError
                ? "⚠ Guardado pendiente"
                : this.saving
                  ? "◌ Sincronizando…"
                  : this.dirty.size
                    ? "◌ Cambios pendientes"
                    : this.active
                      ? "● Progreso sincronizado"
                      : "● Guardado en este navegador";
    node.textContent = text;
  },
  schedule(id) {
    if (!this.active) return;
    this.dirty.add(id);
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => this.flush().catch((e) => notify(e.message, this.conflict)),
      700,
    );
    this.status();
  },
  async flush() {
    if (!this.active) return;
    if (this.conflict)
      throw Error(
        "Carga la versión del servidor para resolver el conflicto entre dispositivos.",
      );
    clearTimeout(this.timer);
    if (this.saving) {
      await this.saving;
      if (this.dirty.size) return this.flush();
      return;
    }
    this.saving = (async () => {
      while (this.dirty.size) {
        const id = this.dirty.values().next().value,
          d = state.drafts[id];
        if (!d) {
          this.dirty.delete(id);
          continue;
        }
        const sent = JSON.stringify(d);
        try {
          const r = await api("draft", {
            scope: this.scope,
            caseId: id,
            draft: JSON.parse(sent),
            version: this.versions[id] || 0,
          });
          this.versions[id] = r.version;
          this.lastError = "";
          if (JSON.stringify(state.drafts[id]) === sent) this.dirty.delete(id);
        } catch (e) {
          this.lastError = e.message;
          if (e.status === 409 && e.message.includes("otro dispositivo"))
            this.conflict = true;
          throw e;
        }
      }
    })();
    this.status();
    try {
      await this.saving;
    } finally {
      this.saving = null;
      this.status();
    }
  },
  async attempt(kind, c, d) {
    if (!this.active) return null;
    if (this.switching || this.blocked)
      throw Error("Espera a que se compruebe el espacio de práctica.");
    this.inflight = true;
    try {
      await this.flush();
      const fingerprint = JSON.stringify([
        kind,
        this.scope,
        c.id,
        d,
        this.versions[c.id] || 0,
      ]);
      if (
        !this.pendingAttempt ||
        this.pendingAttempt.fingerprint !== fingerprint
      )
        this.pendingAttempt = { fingerprint, id: crypto.randomUUID() };
      const r = await api(kind, {
        scope: this.scope,
        caseId: c.id,
        draft: d,
        version: this.versions[c.id] || 0,
        requestId: this.pendingAttempt.id,
      });
      this.pendingAttempt = null;
      if (
        r.event.result !== "Validado" &&
        !state.history.some((h) => h.eventId === r.event.eventId)
      )
        state.history.unshift(r.event);
      save();
      return r;
    } catch (e) {
      this.lastError = e.message;
      if (e.status === 409 && e.message.includes("otro dispositivo"))
        this.conflict = true;
      this.status();
      throw e;
    } finally {
      this.inflight = false;
    }
  },
  readOnly() {
    return (
      !!this.scope &&
      this.memberships.some((m) => m.id === this.scope && m.closed)
    );
  },
  async hint(c) {
    if (this.active && !this.readOnly())
      await api("guidance", { scope: this.scope, caseId: c.id });
  },
  async reload() {
    if (this.active) {
      await this.flush();
      const session = await api("session");
      this.memberships = session.groups || [];
      const targetScope =
        this.scope &&
        !this.memberships.some(
          (m) => m.id === this.scope && m.status === "approved",
        )
          ? ""
          : this.scope;
      await this.load(targetScope);
      this.draw();
      route();
    }
  },
};
async function api(path, body) {
  const r = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    credentials: "same-origin",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  let data;
  try {
    data = await r.json();
  } catch {
    throw Error(
      "El servicio no está disponible. Tus datos locales se conservan.",
    );
  }
  if (!r.ok) {
    const e = Error(data.error || "No se pudo completar la operación.");
    e.status = r.status;
    throw e;
  }
  return data;
}
function notify(message, conflict = false) {
  const n = $("#sync-notice");
  n.hidden = false;
  n.innerHTML = `<span>${esc(message)}</span>${conflict ? '<button id="load-server" class="secondary">Cargar versión del servidor</button>' : '<button id="retry-sync" class="secondary">Reintentar</button>'}`;
  if (conflict)
    $("#load-server").onclick = async () => {
      try {
        const backup = new Blob([JSON.stringify(state, null, 2)], {
          type: "application/json",
        });
        downloadBlob(backup, "borrador-local-antes-de-recargar.json");
        await cloud.load();
        n.hidden = true;
        cloud.draw();
        route();
      } catch (e) {
        n.querySelector("span").textContent = e.message;
      }
    };
  else
    $("#retry-sync").onclick = async () => {
      try {
        if (cloud.blocked) {
          sessionStorage.removeItem("lab-mode-" + cloud.user.id);
        location.reload();
          return;
        }
        await cloud.reload();
        n.hidden = true;
      } catch (e) {
        notify(e.message, cloud.conflict);
      }
    };
}
function downloadBlob(blob, name) {
  const u = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function accountView() {
  const u = cloud.user;
  return `<section class="page-intro"><span class="eyebrow">TU ESPACIO DE APRENDIZAJE</span><h1>Mi cuenta y mis grupos</h1><p>Elige práctica personal o participa en un aula docente. Cada espacio conserva su propio historial.</p></section>${!u ? `<section class="panel"><h2>Continúa desde cualquier dispositivo</h2><p>Entra con la misma cuenta ChatGPT en ordenador, móvil o tableta. La práctica sin cuenta permanece disponible con guardado en este navegador.</p><a class="btn" target="_top" href="/signin-with-chatgpt?return_to=%2Faula%2Findex.html%23cuenta">Entrar con ChatGPT</a></section>` : !(cloud.active || cloud.accountEnabled) ? `<section class="panel"><h2>Activar guardado personal</h2><p>Cuenta de acceso: <b>${esc(u.email)}</b>. Se guardarán tu nombre mostrado, progreso, borradores y respuestas. El historial personal no se muestra en el panel docente.</p><form id="activate-account"><label for="accountname">Nombre que aparecerá en tus solicitudes de grupo</label><input id="accountname" maxlength="120" value="${esc(u.name)}" required><p><a href="#privacidad">Consulta qué datos se conservan y quién puede verlos.</a></p><button>Activar mi espacio personal</button></form></section>` : `<div class="workspace"><section class="panel"><h2>Tu cuenta</h2><p><b>${esc(u.name)}</b><br>${esc(u.email)}</p><p>Los resultados de este espacio se guardan en el servidor. Para continuar en otro dispositivo, entra con esta misma cuenta.</p><div class="actions"><button id="refresh-cloud" class="secondary">Actualizar desde el servidor</button><a href="#progreso" class="btn">Ver mi progreso</a></div><h3>Historial anterior de este navegador</h3><p>Puedes incorporarlo una vez a tu práctica personal. Se identificará como importado y no formará parte del seguimiento de un grupo.</p><button id="import-local" class="secondary">Importar historial anterior</button><p id="import-result" role="status"></p>${cloud.isTeacher ? '<div class="notice"><b>Gestión de grupos disponible</b><p>Tu cuenta ya tiene habilitada la gestión de grupos. Puedes crear y administrar exclusivamente tus propios grupos. El laboratorio no verifica automáticamente tu condición docente.</p><a class="btn" href="#docencia">Crear o gestionar mis grupos</a></div>' : '<div class="notice"><b>¿Quieres organizar un grupo?</b><p>Puedes activar la gestión de grupos sin solicitar permiso. Esta activación no acredita tu condición docente ni te permite acceder a datos de grupos ajenos.</p><button type="button" id="enable-teacher" class="secondary">Activar gestión de mis grupos</button></div>'}<a target="_top" href="/signout-with-chatgpt?return_to=%2Faula%2Findex.html">Cerrar sesión</a></section><section class="panel"><h2>Incorporarme a un grupo</h2><p>Introduce el código que te han facilitado. Antes de pedir la incorporación verás el nombre de la persona responsable. El laboratorio no certifica su condición docente. Tu práctica personal anterior permanece separada.</p><form id="join-group"><label for="joincode">Código de grupo</label><input id="joincode" maxlength="30" autocomplete="off" required><div class="actions" style="margin-top:16px"><button type="button" id="preview-group" class="secondary">Comprobar el grupo y su responsable</button></div><div id="group-preview-info" role="status" aria-live="polite"></div><label id="sharing-label" hidden style="display:none;margin-top:14px"><input id="sharing-confirmation" type="checkbox"> He leído quién administra el grupo y entiendo que podrá ver mi nombre y correo, y, después de aceptarme, mis prácticas realizadas dentro de este grupo. Mi práctica personal permanecerá privada.</label><button id="send-group-request" disabled style="margin-top:16px">Solicitar incorporación</button></form><p id="join-result" role="status"></p><h3>Mis solicitudes</h3>${cloud.memberships.length ? cloud.memberships.map((m) => `<div class="membership"><b>${esc(m.name)}</b><span>${{ pending: "Pendiente de aceptación", approved: "Aceptada", rejected: "No aceptada" }[m.status] || esc(m.status)}${m.closed ? " · Grupo cerrado" : ""}</span></div>`).join("") : '<p class="muted">Todavía no perteneces a ningún grupo.</p>'}</section></div>`}<p><a href="#privacidad">Datos y privacidad</a></p>`;
}
function groupAccessView() {
  const approved = cloud.memberships.filter(g => g.status === "approved");
  const intro = '<section class="page-intro"><a href="#escritorio">← Consola de gestión</a><h1>Grupo docente</h1><p>La persona responsable del grupo podrá revisar las prácticas que registres allí. Su condición docente no está verificada por el laboratorio.</p></section>';
  if (!(cloud.accountEnabled || cloud.active)) return intro + '<section class="panel"><h2>Acceso al grupo</h2><p>Para solicitar la incorporación con el código de tu docente, primero necesitas una cuenta activa.</p><a class="btn" href="#cuenta">Acceder a mi cuenta</a></section>';
  const account = document.createElement("div");
  account.innerHTML = accountView();
  return intro + '<section class="panel"><h2>Elegir grupo</h2>' + (approved.length ? approved.map(g => `<button data-enter-group="${esc(g.id)}">Entrar en ${esc(g.name)}${g.closed ? " · Solo consulta" : ""}</button>`).join(" ") : '<p>Todavía no tienes un grupo aceptado. Solicita la incorporación con tu código y espera la aceptación docente.</p>') + '</section>' + account.querySelector("#join-group").closest("section").outerHTML + (cloud.isTeacher ? '<p><a class="btn" href="#docencia">Crear o gestionar mis grupos docentes</a></p>' : '');
}
function bindGroupAccess() {
  document.querySelectorAll("[data-enter-group]").forEach(button => {
    button.onclick = async () => {
      try {
        await cloud.changeScope(button.dataset.enterGroup);
        location.hash = "escritorio";
      } catch (err) { notify(err.message); }
    };
  });
}
function bindAccount() {
  if ($("#activate-account"))
    $("#activate-account").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("activate", { name: $("#accountname").value });
        location.reload();
      } catch (err) {
        notify(err.message);
      }
    };
  if ($("#enable-teacher")) $("#enable-teacher").onclick = async () => {
    try {
      await api("teacher/enable", {});
      cloud.isTeacher = true;
      cloud.draw();
      route();
    } catch (e) { notify(e.message); }
  };
  if ($("#join-group")) {
    let reviewedGroup = null;
    const code = $("#joincode");
    const info = $("#group-preview-info");
    const consent = $("#sharing-confirmation");
    const label = $("#sharing-label");
    const send = $("#send-group-request");
    function resetPreview() {
      reviewedGroup = null;
      consent.checked = false;
      label.hidden = true;
      label.style.display = "none";
      send.disabled = true;
      info.textContent = "";
    }
    code.addEventListener("input", resetPreview);
    consent.addEventListener("change", () => { send.disabled = !(reviewedGroup && consent.checked); });
    $("#preview-group").onclick = async () => {
      resetPreview();
      try {
        const r = await api("group-preview?code=" + encodeURIComponent(code.value));
        reviewedGroup = r;
        // textContent evita interpretar como HTML el nombre declarado del grupo.
        const title = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = r.name + " — Responsable: " + r.responsible;
        title.appendChild(strong);
        const notice = document.createElement("p");
        notice.textContent = r.notice;
        info.replaceChildren(title, notice);
        label.hidden = false;
        label.style.display = "block";
      } catch (err) { info.textContent = err.message; }
    };
    $("#join-group").onsubmit = async (e) => {
      e.preventDefault();
      if (!reviewedGroup || !consent.checked) return;
      try {
        const r = await api("join", {
          code: code.value,
          previewGroupId: reviewedGroup.id,
          acceptSharing: true
        });
        const message = r.status === "approved"
          ? "Ya estás aceptado en este grupo."
          : "Solicitud registrada. La persona responsable debe aceptarte.";
        const s = await api("session");
        cloud.memberships = s.groups;
        cloud.draw();
        route();
        if ($("#join-result")) $("#join-result").textContent = message;
      } catch (err) {
        if ($("#join-result")) $("#join-result").textContent = err.message;
      }
    };
  }
  if ($("#refresh-cloud"))
    $("#refresh-cloud").onclick = async () => {
      try {
        await cloud.reload();
      } catch (e) {
        notify(e.message, cloud.conflict);
      }
    };
  if ($("#import-local"))
    $("#import-local").onclick = async () => {
      try {
        if (cloud.scope)
          throw Error(
            "Selecciona primero Práctica personal en el selector superior.",
          );
        const previous = JSON.parse(
          localStorage.getItem("aulaTGSS-v1") || "{}",
        );
        const r = await api("import", {
          history: previous.history || [],
          drafts: previous.drafts || {},
        });
        $("#import-result").textContent =
          `Se han importado ${r.count} registros, identificados como historial no verificado.`;
        await cloud.load();
      } catch (e) {
        $("#import-result").textContent = e.message;
      }
    };
}
function privacyView() {
  return `<section class="page-intro"><span class="eyebrow">DATOS Y PRIVACIDAD</span><h1>Tú eliges dónde practicar</h1></section><div class="panel"><h2>Práctica sin cuenta</h2><p>Los borradores y el progreso se guardan en este navegador. No se envían como historial personal al servidor ni al panel docente. No se sincronizan entre dispositivos.</p><h2>Cuenta personal</h2><p>El acceso usa la identificación de ChatGPT. Al activar el espacio se guardan el identificador de cuenta de este sitio, correo de acceso, nombre mostrado, borradores, respuestas, justificaciones, resultados, consultas de orientación registradas y fechas del servidor. No necesitas aportar DNI, NUSS ni otros identificadores reales para estas prácticas ficticias.</p><h2>Aula docente</h2><p>Antes de solicitar incorporación, el laboratorio muestra el nombre declarado de la persona responsable del grupo, cuya condición docente no verifica automáticamente. Debes confirmar que conoces qué datos compartes. Al solicitar incorporación, esa persona verá tu nombre y correo de cuenta para comprobar tu pertenencia a la actividad. Solo después de la aceptación podrás registrar prácticas en ese grupo. La docente puede ver y exportar esas respuestas, resultados, justificaciones y ayudas registradas. Otros estudiantes no tienen acceso a ellas. La práctica personal y los registros importados no se comparten con el grupo. Si tienes dudas sobre la identidad del responsable, no solicites incorporarte y verifica el código por un canal institucional.</p><h2>Alcance del seguimiento</h2><p>Los campos se validan en el servidor. Las consultas de orientación registradas no permiten determinar si se han usado ayudas externas. Las justificaciones libres no reciben calificación jurídica automática. Las actividades evaluables tienen configuración, entregas y rúbrica propias. Las calificaciones las introduce la docente y solo se muestran al estudiante cuando ella publica los resultados. Los resultados de práctica libre no se convierten automáticamente en calificaciones.</p><h2>Conservación y solicitudes</h2><p>Puedes exportar tu historial desde Mi progreso. El cierre de un grupo detiene nuevas incorporaciones y registros, pero no borra su historial. Para gestionar conservación, rectificación o supresión de datos del aula, contacta con la docente responsable: <a href="mailto:vicente@uji.es">vicente@uji.es</a>. El plazo de conservación y la utilización de esta plataforma para evaluación oficial deben concretarse con la Universidad antes de recoger datos académicos reales.</p><p><a href="https://openai.com/policies/privacy-policy/" target="_blank" rel="noopener">Información sobre privacidad del proveedor de acceso y alojamiento</a></p></div>`;
}
const teacherUI = {
  selected: "",
  student: "",
  data: null,
  students: [],
  groups: [],
};
async function teacherView() {
  if (!cloud.user || !(cloud.accountEnabled || cloud.active) || !cloud.isTeacher) {
    $("#app").innerHTML =
      '<section class="panel"><h1>Panel docente</h1><p>Este espacio requiere la cuenta docente autorizada.</p><a href="#cuenta">Ir a mi cuenta</a></section>';
    return;
  }
  try {
    const r = await api("teacher/groups");
    teacherUI.groups = r.groups;
    $("#app").innerHTML =
      `<section class="page-intro"><span class="eyebrow">RL0918 · SEGUIMIENTO FORMATIVO</span><h1>Panel docente</h1><p>Administra únicamente tus grupos. Tu condición docente no está verificada por esta plataforma; no debes atribuirte una acreditación institucional que no tengas. Solo verás las prácticas registradas voluntariamente dentro de tus grupos.</p></section><section class="panel"><h2>Mis grupos</h2><p class="muted">Puedes gestionar grupos sin autorización previa de la administradora. Tu identidad docente no se certifica automáticamente. Comprueba la identidad de quienes soliciten incorporarse y no utilices datos académicos oficiales sin autorización institucional.</p><form id="new-group" class="group-create"><label for="group-name">Nombre del grupo y curso académico</label><input id="group-name" value="RL0918 · 2026–2027" maxlength="160" required><button>Crear grupo</button></form>${r.groups.length ? `<label for="teacher-group">Selecciona el grupo</label><select id="teacher-group"><option value="">Elige un grupo</option>${r.groups.map((g) => `<option value="${g.id}" ${g.id === teacherUI.selected ? "selected" : ""}>${esc(g.name)} · ${g.approved} aceptados · ${g.pending} pendientes${g.closed ? " · Cerrado" : ""}</option>`).join("")}</select>` : '<p class="muted">Crea el primer grupo para obtener su código de incorporación.</p>'}</section><div id="teacher-detail"></div>`;
    $("#new-group").onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button");
      btn.disabled = true;
      try {
        const g = await api("teacher/groups", { name: $("#group-name").value });
        teacherUI.selected = g.id;
        await teacherView();
      } catch (err) {
        notify(err.message);
        btn.disabled = false;
      }
    };
    if ($("#teacher-group"))
      $("#teacher-group").onchange = async (e) => {
        teacherUI.selected = e.target.value;
        teacherUI.student = "";
        await teacherDetail();
      };
    if (teacherUI.selected) await teacherDetail();
  } catch (e) {
    notify(e.message);
  }
}
async function teacherDetail() {
  const id = teacherUI.selected;
  if (!id) {
    $("#teacher-detail").innerHTML = "";
    return;
  }
  try {
    const [r, p] = await Promise.all([
      api("teacher/group?group=" + encodeURIComponent(id)),
      api("teacher/progress?group=" + encodeURIComponent(id)),
    ]);
    teacherUI.data = p;
    teacherUI.students = r.members;
    const g = r.group;
    $("#teacher-detail").innerHTML =
      `<section class="panel" style="margin-top:22px"><div class="section-head"><h2>${esc(g.name)}</h2><button id="close-group" class="secondary">${g.closed ? "Reabrir grupo" : "Cerrar grupo"}</button></div><p>Código para solicitar incorporación: <strong class="join-code">${esc(g.code)}</strong></p><p class="muted">Comparte este código con tu alumnado por el Aula Virtual. El nombre mostrado es declarado por la persona; comprueba su identidad y matrícula antes de aceptar. La cuenta de acceso puede ser distinta de su correo universitario.</p><h3>Solicitudes pendientes</h3>${
        r.members.some((m) => m.status === "pending")
          ? `<div class="scroll-table"><table><thead><tr><th>Nombre declarado</th><th>Correo de acceso</th><th>Acción</th></tr></thead><tbody>${r.members
              .filter((m) => m.status === "pending")
              .map(
                (m, i) =>
                  `<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td><button class="approve-member" data-user="${esc(m.user_id)}">Aceptar</button> <button class="reject-member secondary" data-user="${esc(m.user_id)}">No aceptar</button></td></tr>`,
              )
              .join("")}</tbody></table></div>`
          : '<p class="muted">No hay solicitudes pendientes.</p>'
      }<details><summary>Solicitudes no aceptadas (${r.members.filter((m) => m.status === "rejected").length})</summary>${r.members
        .filter((m) => m.status === "rejected")
        .map((m) => `<p>${esc(m.name)} · ${esc(m.email)}</p>`)
        .join(
          "",
        )}</details></section><div class="section-head"><h2>Progreso del grupo</h2><button id="teacher-csv" class="secondary">Exportar CSV</button></div><div id="teacher-summary"></div><section class="panel"><label for="student-filter">Revisar respuestas de un estudiante</label><select id="student-filter"><option value="">Todo el grupo</option>${r.members
        .filter((m) => m.status === "approved")
        .map(
          (m) =>
            `<option value="${esc(m.user_id)}" ${teacherUI.student === m.user_id ? "selected" : ""}>${esc(m.name)} · ${esc(m.email)}</option>`,
        )
        .join("")}</select><div id="teacher-attempts"></div></section>`;
    $("#close-group").onclick = async () => {
      try {
        await api("teacher/close", { groupId: id, closed: !g.closed });
        await teacherView();
      } catch (e) {
        notify(e.message);
      }
    };
    for (const b of document.querySelectorAll(".approve-member,.reject-member"))
      b.onclick = async () => {
        b.disabled = true;
        try {
          await api("teacher/member", {
            groupId: id,
            userId: b.dataset.user,
            status: b.classList.contains("approve-member")
              ? "approved"
              : "rejected",
          });
          await teacherView();
        } catch (e) {
          notify(e.message);
          b.disabled = false;
        }
      };
    $("#student-filter").onchange = (e) => {
      teacherUI.student = e.target.value;
      renderTeacherAttempts();
    };
    $("#teacher-csv").onclick = exportTeacherCSV;
    renderTeacherSummary();
    renderTeacherAttempts();
    await loadTeacherActivities(id);
  } catch (e) {
    notify(e.message);
  }
}
function summaryRows() {
  return teacherUI.students
    .filter((m) => m.status === "approved")
    .map((m) => {
      const rows = teacherUI.data.attempts.filter(
          (a) => a.user_id === m.user_id && a.result !== "Validado",
        ),
        done = new Set(
          rows.filter((a) => a.result === "Completado").map((a) => a.case_id),
        );
      let firstOK = 0;
      for (const id of new Set(rows.map((a) => a.case_id))) {
        const earliest = rows
          .filter((a) => a.case_id === id)
          .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
        if (earliest.result === "Completado") firstOK++;
      }
      return { m, rows, done, firstOK };
    });
}
function renderTeacherSummary() {
  const items = summaryRows();
  $("#teacher-summary").innerHTML = items.length
    ? `<div class="scroll-table"><table><thead><tr><th>Estudiante</th><th>Completadas</th><th>Resueltas sin incidencias previas</th><th>Intentos con incidencias</th><th>Orientaciones registradas</th><th>Última actividad</th></tr></thead><tbody>${items
        .map(
          ({ m, rows, done, firstOK }) =>
            `<tr><td>${esc(m.name)}<br><small>${esc(m.email)}</small></td><td>${done.size} / ${cases.length}<details><summary>Por actividad y nivel</summary>${Object.entries(
              groups,
            )
              .map(
                ([id, name]) =>
                  `<p>${esc(name)}: ${cases.filter((c) => c.group === id && done.has(c.id)).length} / 35</p>`,
              )
              .join(
                "",
              )}${levels.map((level) => `<p>${level}: ${cases.filter((c) => c.level === level && done.has(c.id)).length} / ${cases.filter((c) => c.level === level).length}</p>`).join("")}</details></td><td>${firstOK}</td><td>${rows.filter((a) => a.result === "Incidencias").length}</td><td>${teacherUI.data.guidance.filter((h) => h.user_id === m.user_id).reduce((s, h) => s + h.views, 0)}</td><td>${rows[0] ? new Date(rows[0].created_at).toLocaleString("es-ES") : "Sin actividad"}</td></tr>`,
        )
        .join(
          "",
        )}</tbody></table></div><p class="muted">Las consultas de orientación son registros del sitio; no miden ayudas externas. Los datos se limitan a este grupo.</p>`
    : '<div class="notice">Todavía no hay estudiantes aceptados. Tu panel se completará cuando aceptes solicitudes y practiquen dentro del aula.</div>';
}
function renderTeacherAttempts() {
  const rows = teacherUI.data.attempts.filter(
    (a) =>
      a.result !== "Validado" &&
      (!teacherUI.student || a.user_id === teacherUI.student),
  );
  $("#teacher-attempts").innerHTML =
    `<h3>Respuestas y justificaciones (${rows.length})</h3>${
      rows.length
        ? rows
            .map(
              (a, i) =>
                `<details class="attempt-review"><summary>${esc(a.name)} · ${esc(cases.find((c) => c.id === a.case_id)?.title || a.case_id)} · ${esc(a.result)} · ${new Date(a.created_at).toLocaleString("es-ES")}</summary><ul class="facts">${Object.entries(
                  JSON.parse(a.answers),
                )
                  .map(
                    ([k, v]) =>
                      `<li><b>${esc(cases.find((c) => c.id === a.case_id)?.fields.find((f) => f.id === k)?.label || k)}</b>${esc(v)}</li>`,
                  )
                  .join(
                    "",
                  )}</ul><h4>Justificación escrita</h4><p class="prewrap">${esc(a.reflection || "No corresponde o no se solicitó texto libre.")}</p><p>Consultas de orientación acumuladas antes de este registro: ${a.guidance_views}</p><details><summary>Comentarios de validación</summary>${JSON.parse(
                  a.details,
                )
                  .map((e) => `<p>${esc(e)}</p>`)
                  .join(
                    "",
                  )}</details><label for="review-${i}">Comentario docente (visible para este estudiante)</label><textarea id="review-${i}" rows="3" maxlength="10000">${esc(a.feedback || "")}</textarea><button class="save-review" data-index="${i}" data-id="${esc(a.id)}">Guardar comentario</button><span id="review-status-${i}" role="status"></span></details>`,
            )
            .join("")
        : '<p class="muted">Aún no hay intentos para esta selección.</p>'
    }`;
  for (const b of document.querySelectorAll(".save-review"))
    b.onclick = async () => {
      try {
        await api("teacher/review", {
          groupId: teacherUI.selected,
          attemptId: b.dataset.id,
          feedback: document.getElementById("review-" + b.dataset.index).value,
        });
        document.getElementById(
          "review-status-" + b.dataset.index,
        ).textContent = " Comentario guardado.";
      } catch (e) {
        notify(e.message);
      }
    };
}
function csvCell(v) {
  let s = String(v ?? "");
  if (/^[\s]*[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
function exportTeacherCSV() {
  const header = [
    "Estudiante",
    "Correo de acceso",
    "Práctica",
    "Actividad",
    "Nivel",
    "Fecha servidor",
    "Resultado",
    "Orientaciones previas registradas",
    "Respuestas",
    "Justificación",
    "Comentario docente",
  ];
  const rows = teacherUI.data.attempts
    .filter((a) => a.result !== "Validado")
    .map((a) => {
      const c = cases.find((c) => c.id === a.case_id);
      return [
        a.name,
        a.email,
        c?.title || a.case_id,
        groups[c?.group] || "",
        c?.level || "",
        a.created_at,
        a.result,
        a.guidance_views,
        a.answers,
        a.reflection,
        a.feedback || "",
      ];
    });
  downloadBlob(
    new Blob(
      [
        "\uFEFF" +
          [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
    "progreso-grupo-tgss.csv",
  );
}
