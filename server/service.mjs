import { assessmentAPI } from "./assessment.mjs";
import { cases, groups } from "./catalog.mjs";
import { assess } from "./validation.mjs";
const TEACHER_EMAIL = "vicente@uji.es";
const catalog = new Map(cases.map((c) => [c.id, c]));
const now = () => new Date().toISOString();
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new ApiError(status, message);
};
const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      Vary: "Cookie",
      "X-Content-Type-Options": "nosniff",
    },
  });
const run = (db, sql, ...args) =>
  db
    .prepare(sql)
    .bind(...args)
    .run();
const first = (db, sql, ...args) =>
  db
    .prepare(sql)
    .bind(...args)
    .first();
const all = async (db, sql, ...args) =>
  (
    await db
      .prepare(sql)
      .bind(...args)
      .all()
  ).results;
// El perfil docente se activa voluntariamente. Ningún docente obtiene acceso
// a grupos ajenos: todas las operaciones comprueban owner_id en ownGroup.
const legacyTeacher = (u) => !!u && u.email.toLowerCase() === TEACHER_EMAIL;
async function teacher(db, u) {
  if (!u) return false;
  if (legacyTeacher(u)) return true; // Compatibilidad con la cuenta original.
  return !!(await first(db, "SELECT user_id FROM teacher_profiles WHERE user_id=?", u.userId));
}
function siteAdmin(u) {
  // No se conceden privilegios globales si no se configura el listado.
  const emails = (globalThis.process?.env?.LAB_ADMIN_EMAILS || "")
    .split(",").map(v => v.trim().toLowerCase()).filter(Boolean);
  return !!u && emails.includes(u.email.toLowerCase());
}
// Los responsables de grupo pueden activar su espacio de forma voluntaria.
// La activación NO acredita condición de profesor ni concede acceso a otros grupos.
// Una identidad docente verificada requerirá un proceso separado (no implementado).
// Limitar los bytes antes de construir el JSON completo en memoria.
// Content-Length es solo una optimización: un cliente podría omitirlo o falsearlo.
const MAX_JSON_BYTES = 500000;
async function boundedJsonText(request) {
  const declared = request.headers.get("content-length");
  if (declared !== null && /^\d+$/.test(declared) && Number(declared) > MAX_JSON_BYTES)
    fail(413, "La solicitud es demasiado grande.");
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_JSON_BYTES) {
        await reader.cancel().catch(() => {});
        fail(413, "La solicitud es demasiado grande.");
      }
      chunks.push(value);
    }
    const buffer = new Uint8Array(bytes);
    let offset = 0;
    for (const chunk of chunks) {
      buffer.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } finally {
    reader.releaseLock();
  }
}
const text = (v, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
function snapshot(raw, c) {
  if (!raw || typeof raw !== "object") fail(400, "Ficha no válida.");
  const values = {};
  for (const f of c.fields) {
    const v = raw.values?.[f.id];
    values[f.id] = typeof v === "string" ? v.slice(0, 500) : "";
  }
  return {
    act: text(raw.act, 150),
    values,
    reflection: text(raw.reflection, 10000),
  };
}
function eventView(row) {
  return {
    id: row.case_id,
    eventId: row.id,
    date: row.created_at,
    result: row.result,
    details: JSON.parse(row.details),
    answers: JSON.parse(row.answers),
    reflection: row.reflection,
    guidanceViews: row.guidance_views,
    feedback: row.feedback || "",
    origin: "server",
  };
}
async function active(db, u) {
  const a = await first(db, "SELECT * FROM accounts WHERE id=?", u.userId);
  if (!a) fail(403, "Activa primero el guardado de tu cuenta.");
  return a;
}
async function accessScope(db, u, scope, write = false) {
  if (!scope) return;
  const g = await first(
    db,
    "SELECT c.*,m.status FROM cohorts c LEFT JOIN members m ON m.group_id=c.id AND m.user_id=? WHERE c.id=?",
    u.userId,
    scope,
  );
  if (!g || g.status !== "approved")
    fail(403, "Tu cuenta no está aceptada en este grupo.");
  if (write && g.closed)
    fail(
      409,
      "El grupo está cerrado. Puedes consultar su historial o seguir en práctica personal.",
    );
}
async function ownGroup(db, u, id) {
  if (!(await teacher(db, u))) fail(403, "Activa primero tu perfil docente.");
  const g = await first(
    db,
    "SELECT * FROM cohorts WHERE id=? AND owner_id=?",
    id,
    u.userId,
  );
  if (!g) fail(404, "Grupo no disponible.");
  return g;
}
async function memberships(db, u) {
  return all(
    db,
    "SELECT c.id,c.name,c.closed,m.status,m.requested_at,m.approved_at FROM members m JOIN cohorts c ON c.id=m.group_id WHERE m.user_id=? ORDER BY m.requested_at DESC",
    u.userId,
  );
}
export async function handle(request, db, user) {
  try {
    const url = new URL(request.url),
      path = url.pathname.replace(/^\/api\/?/, "");
    if (request.method !== "GET") {
      if (request.headers.get("origin") !== url.origin)
        fail(403, "La operación debe realizarse desde este sitio.");
      if (!request.headers.get("content-type")?.startsWith("application/json"))
        fail(415, "Se requiere una solicitud JSON.");
    }
    if (path === "session" && request.method === "GET") {
      if (!user)
        return json({ user: null, teacher: false, active: false, groups: [] });
      const a = await first(
        db,
        "SELECT * FROM accounts WHERE id=?",
        user.userId,
      );
      return json({
        user: {
          id: user.userId,
          email: user.email,
          name: a?.name || user.displayName,
        },
        teacher: await teacher(db, user),
        active: !!a,
        groups: a ? await memberships(db, user) : [],
      });
    }
    if (!user)
      fail(401, "Inicia sesión para guardar o consultar datos personales.");
    let body = {};
    if (request.method !== "GET") {
      let raw;
      try {
        raw = await boundedJsonText(request);
        body = JSON.parse(raw);
      } catch (error) {
        if (error instanceof ApiError) throw error;
        fail(400, "Formato de solicitud no válido.");
      }
    }
    if (path === "activate" && request.method === "POST") {
      const name = text(body.name, 120) || user.displayName;
      await run(
        db,
        "INSERT INTO accounts(id,email,name,created_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,name=excluded.name",
        user.userId,
        user.email,
        name,
        now(),
      );
      return json({ ok: true });
    }
    await active(db, user);
    if (path === "teacher/enable" && request.method === "POST") {
      await run(db,
        "INSERT INTO teacher_profiles(user_id,created_at) VALUES(?,?) ON CONFLICT(user_id) DO NOTHING",
        user.userId, now());
      return json({ ok: true, teacher: true });
    }
    if (path === "admin/summary" && request.method === "GET") {
      if (!siteAdmin(user)) fail(403, "Resumen reservado a la administración del laboratorio.");
      const counts = {};
      for (const [key, table] of Object.entries({
        accounts: "accounts", teachers: "teacher_profiles", groups: "cohorts",
        attempts: "attempts", submissions: "submissions", activities: "activities"
      })) counts[key] = Number((await first(db, `SELECT count(*) AS n FROM ${table}`))?.n || 0);
      const grouped = await all(db,
        "SELECT case_id,result,count(*) AS n FROM attempts GROUP BY case_id,result");
      const modules = {};
      for (const row of grouped) {
        const c = catalog.get(row.case_id);
        const category = c?.group || row.case_id;
        const module = category.startsWith("delta") ? "Delt@" :
          category.startsWith("cepross") ? "CEPROSS" :
          category.startsWith("red") ? "RED / SILTRA" :
          category.startsWith("sld") ? "SLD / Cotización" :
          category.startsWith("mutua") ? "Mutuas" : "TGSS / Encuadramiento";
        if (!modules[module]) modules[module] = { total: 0, completed: 0, incidents: 0 };
        const n = Number(row.n);
        modules[module].total += n;
        if (row.result === "Completado") modules[module].completed += n;
        if (row.result === "Incidencias") modules[module].incidents += n;
      }
      // No se devuelven nombres, correos, respuestas ni grupos pequeños.
      return json({ counts, modules, note: "Solo actividad registrada en cuentas; excluye práctica local anónima." });
    }
    // Vista informativa antes de compartir datos con un grupo. No se muestra
    // el correo personal del responsable al introducir un código.
    if (path === "group-preview" && request.method === "GET") {
      const code = text(url.searchParams.get("code"), 30).toUpperCase();
      if (!code) fail(400, "Introduce el código de grupo.");
      const group = await first(db,
        "SELECT c.id,c.name,a.name AS owner_name FROM cohorts c JOIN accounts a ON a.id=c.owner_id WHERE c.code=? AND c.closed=0",
        code);
      if (!group) fail(404, "Código incorrecto o grupo cerrado.");
      return json({
        id: group.id,
        name: group.name,
        responsible: group.owner_name,
        verifiedTeacher: false,
        notice: "La condición de profesor de quien administra este grupo NO ha sido verificada por el laboratorio. Si te incorporas, podrá ver tu nombre y correo, y después de aceptarte, las prácticas que realices dentro de este grupo. Tu práctica personal no se comparte."
      });
    }
    if (path === "join" && request.method === "POST") {
      const code = text(body.code, 30).toUpperCase();
      const g = await first(
        db,
        "SELECT * FROM cohorts WHERE code=? AND closed=0",
        code,
      );
      if (!g) fail(404, "Código incorrecto o grupo cerrado.");
      const exists = await first(
        db,
        "SELECT status FROM members WHERE group_id=? AND user_id=?",
        g.id,
        user.userId,
      );
      if (exists) return json({ status: exists.status });
      if (body.acceptSharing !== true || body.previewGroupId !== g.id)
        fail(400, "Debes consultar la identidad del responsable y aceptar expresamente qué datos compartirás antes de solicitar incorporación.");
      const n = await first(
        db,
        "SELECT count(*) AS n FROM members WHERE user_id=?",
        user.userId,
      );
      if (n.n >= 20)
        fail(429, "Se ha alcanzado el límite de solicitudes de grupo.");
      await run(
        db,
        "INSERT INTO members(group_id,user_id,status,requested_at) VALUES(?,?,?,?)",
        g.id,
        user.userId,
        "pending",
        now(),
      );
      return json({ status: "pending" });
    }
    if (path === "teacher/groups") {
      if (!(await teacher(db, user))) fail(403, "Activa primero tu perfil docente.");
      if (request.method === "GET")
        return json({
          groups: await all(
            db,
            "SELECT c.*,(SELECT count(*) FROM members m WHERE m.group_id=c.id AND m.status='pending') AS pending,(SELECT count(*) FROM members m WHERE m.group_id=c.id AND m.status='approved') AS approved FROM cohorts c WHERE owner_id=? ORDER BY created_at DESC",
            user.userId,
          ),
        });
      if (request.method === "POST") {
        const name = text(body.name, 160);
        if (!name) fail(400, "Indica el nombre del grupo.");
        const count = await first(db, "SELECT count(*) AS n FROM cohorts WHERE owner_id=?", user.userId);
        if (Number(count?.n || 0) >= 20) fail(429, "Has alcanzado el máximo de 20 grupos por cuenta. Contacta con la administración si necesitas más.");
        const id = crypto.randomUUID(),
          code = crypto
            .randomUUID()
            .replace(/-/g, "")
            .slice(0, 12)
            .toUpperCase();
        await run(
          db,
          "INSERT INTO cohorts(id,owner_id,name,code,closed,created_at) VALUES(?,?,?,?,0,?)",
          id,
          user.userId,
          name,
          code,
          now(),
        );
        return json({ id, name, code, closed: 0 });
      }
    }
    if (
      path === "activities" ||
      path.startsWith("activity") ||
      path.startsWith("teacher/activit") ||
      [
        "teacher/grade",
        "teacher/release-grades",
        "teacher/reopen-grading",
      ].includes(path)
    ) {
      const result = await assessmentAPI({
        path,
        request,
        url,
        body,
        db,
        user,
        fail,
        json,
        run,
        first,
        all,
        ownGroup,
        accessScope,
      });
      if (result) return result;
    }
    if (path.startsWith("teacher/")) {
      const g = await ownGroup(
        db,
        user,
        text(body.groupId || url.searchParams.get("group"), 80),
      );
      if (path === "teacher/group" && request.method === "GET")
        return json({
          group: g,
          members: await all(
            db,
            "SELECT m.user_id,m.status,m.requested_at,m.approved_at,a.name,a.email FROM members m JOIN accounts a ON a.id=m.user_id WHERE m.group_id=? ORDER BY m.requested_at",
            g.id,
          ),
        });
      if (path === "teacher/member" && request.method === "POST") {
        if (!["approved", "rejected"].includes(body.status))
          fail(400, "Estado no válido.");
        const current = await first(
          db,
          "SELECT status FROM members WHERE group_id=? AND user_id=?",
          g.id,
          text(body.userId, 150),
        );
        if (!current) fail(404, "Solicitud no disponible.");
        if (current.status !== "pending")
          fail(409, "Esta solicitud ya se ha resuelto.");
        await run(
          db,
          "UPDATE members SET status=?,approved_at=? WHERE group_id=? AND user_id=? AND status='pending'",
          body.status,
          body.status === "approved" ? now() : null,
          g.id,
          body.userId,
        );
        return json({ ok: true });
      }
      if (path === "teacher/close" && request.method === "POST") {
        await run(
          db,
          "UPDATE cohorts SET closed=? WHERE id=? AND owner_id=?",
          body.closed ? 1 : 0,
          g.id,
          user.userId,
        );
        return json({ ok: true });
      }
      if (path === "teacher/progress" && request.method === "GET") {
        const student = text(url.searchParams.get("student"), 150);
        // El panel solo consulta movimientos hechos explícitamente en este grupo; nunca práctica personal ni importaciones.
        let sql =
          "SELECT t.*,a.name,a.email,r.feedback FROM attempts t JOIN accounts a ON a.id=t.user_id LEFT JOIN reviews r ON r.attempt_id=t.id WHERE t.scope=?";
        const args = [g.id];
        if (student) {
          sql += " AND t.user_id=?";
          args.push(student);
        }
        sql += " ORDER BY t.created_at DESC";
        return json({
          attempts: await all(db, sql, ...args),
          guidance: await all(db, "SELECT * FROM guidance WHERE scope=?", g.id),
        });
      }
      if (path === "teacher/review" && request.method === "POST") {
        const a = await first(
          db,
          "SELECT id FROM attempts WHERE id=? AND scope=?",
          text(body.attemptId, 300),
          g.id,
        );
        if (!a) fail(404, "Intento no disponible en este grupo.");
        await run(
          db,
          "INSERT INTO reviews(attempt_id,teacher_id,feedback,updated_at) VALUES(?,?,?,?) ON CONFLICT(attempt_id) DO UPDATE SET feedback=excluded.feedback,updated_at=excluded.updated_at",
          a.id,
          user.userId,
          text(body.feedback, 10000),
          now(),
        );
        return json({ ok: true });
      }
      fail(404, "Operación no disponible.");
    }
    const scope = text(
      request.method === "GET" ? url.searchParams.get("scope") : body.scope,
      80,
    );
    await accessScope(db, user, scope, request.method !== "GET");
    if (path === "progress" && request.method === "GET") {
      const rows = await all(
        db,
        "SELECT t.*,r.feedback FROM attempts t LEFT JOIN reviews r ON r.attempt_id=t.id WHERE t.user_id=? AND t.scope=? ORDER BY created_at DESC",
        user.userId,
        scope,
      );
      const dr = await all(
        db,
        "SELECT * FROM drafts WHERE user_id=? AND scope=?",
        user.userId,
        scope,
      );
      const legacy = scope
        ? null
        : await first(
            db,
            "SELECT history FROM imports WHERE user_id=?",
            user.userId,
          );
      return json({
        history: [
          ...rows.filter((r) => r.result !== "Validado").map(eventView),
          ...(legacy ? JSON.parse(legacy.history) : []),
        ],
        drafts: Object.fromEntries(
          dr.map((d) => [
            d.case_id,
            { ...JSON.parse(d.data), version: d.version },
          ]),
        ),
        guidance: await all(
          db,
          "SELECT case_id,views FROM guidance WHERE user_id=? AND scope=?",
          user.userId,
          scope,
        ),
      });
    }
    if (path === "import" && request.method === "POST") {
      if (scope)
        fail(
          400,
          "El historial previo solo se incorpora a tu práctica personal.",
        );
      if (!Array.isArray(body.history) || body.history.length > 1000)
        fail(400, "Historial demasiado grande o no válido.");
      const history = body.history
        .filter((h) => catalog.has(h.id))
        .map((h) => ({
          id: h.id,
          date: Number.isFinite(Date.parse(h.date))
            ? new Date(h.date).toISOString()
            : now(),
          result: h.result === "Completado" ? "Completado" : "Incidencias",
          details: [
            "Historial importado del navegador. Resultado no verificado por el servidor.",
            ...(Array.isArray(h.details)
              ? h.details.slice(0, 10).map((v) => text(v, 700))
              : []),
          ],
          answers: snapshot({ values: h.answers || {} }, catalog.get(h.id))
            .values,
          reflection: text(h.reflection, 10000),
          origin: "imported",
        }));
      const statements = [
        db
          .prepare(
            "INSERT INTO imports(user_id,history,created_at) VALUES(?,?,?)",
          )
          .bind(user.userId, JSON.stringify(history), now()),
      ];
      for (const [id, raw] of Object.entries(body.drafts || {}).slice(0, cases.length)) {
        const c = catalog.get(id);
        if (!c) continue;
        statements.push(
          db
            .prepare(
              "INSERT INTO drafts(user_id,scope,case_id,data,version,updated_at) VALUES(?,?,?,?,1,?) ON CONFLICT(user_id,scope,case_id) DO NOTHING",
            )
            .bind(user.userId, "", id, JSON.stringify(snapshot(raw, c)), now()),
        );
      }
      const exists = await first(
        db,
        "SELECT user_id FROM imports WHERE user_id=?",
        user.userId,
      );
      if (exists)
        fail(409, "Ya has importado un historial previo en esta cuenta.");
      await db.batch(statements);
      return json({ ok: true, count: history.length });
    }
    const c = catalog.get(body.caseId);
    if (!c) fail(400, "Supuesto no válido.");
    if (path === "draft" && request.method === "POST") {
      const d = snapshot(body.draft, c),
        version = Number(body.version) || 0;
      if (!Number.isSafeInteger(version) || version < 0)
        fail(400, "Versión no válida.");
      let result;
      if (version === 0)
        result = await run(
          db,
          "INSERT INTO drafts(user_id,scope,case_id,data,version,updated_at) VALUES(?,?,?,?,1,?) ON CONFLICT(user_id,scope,case_id) DO NOTHING",
          user.userId,
          scope,
          c.id,
          JSON.stringify(d),
          now(),
        );
      else
        result = await run(
          db,
          "UPDATE drafts SET data=?,version=version+1,updated_at=? WHERE user_id=? AND scope=? AND case_id=? AND version=?",
          JSON.stringify(d),
          now(),
          user.userId,
          scope,
          c.id,
          version,
        );
      if (result.meta.changes === 0)
        fail(
          409,
          "Este borrador se ha modificado desde otro dispositivo. Carga la versión del servidor antes de continuar.",
        );
      return json({ version: version + 1 });
    }
    if (path === "guidance" && request.method === "POST") {
      await run(
        db,
        "INSERT INTO guidance(user_id,scope,case_id,views) VALUES(?,?,?,1) ON CONFLICT(user_id,scope,case_id) DO UPDATE SET views=views+1",
        user.userId,
        scope,
        c.id,
      );
      return json({ ok: true });
    }
    if (
      (path === "validate" || path === "complete") &&
      request.method === "POST"
    ) {
      const reqid = text(body.requestId, 80);
      if (!/^[a-zA-Z0-9-]{16,80}$/.test(reqid))
        fail(400, "Identificador de solicitud no válido.");
      const id = user.userId + ":" + reqid;
      const previous = await first(
        db,
        "SELECT * FROM attempts WHERE id=? AND user_id=?",
        id,
        user.userId,
      );
      if (previous) {
        if (previous.case_id !== c.id || previous.scope !== scope)
          fail(409, "Identificador de intento ya utilizado.");
        return json({
          event: eventView(previous),
          errors:
            previous.result === "Incidencias"
              ? JSON.parse(previous.details)
              : [],
        });
      }
      if (path === "complete") {
        const current = await first(
          db,
          "SELECT version FROM drafts WHERE user_id=? AND scope=? AND case_id=?",
          user.userId,
          scope,
          c.id,
        );
        if (current && current.version !== (Number(body.version) || 0))
          fail(
            409,
            "El borrador cambió en otro dispositivo. Carga la versión del servidor antes de registrar.",
          );
      }
      const d = snapshot(body.draft, c),
        errors = assess(c, d);
      if (path === "complete" && errors.length)
        fail(
          422,
          "La ficha no está resuelta. Vuelve a validarla antes de registrar.",
        );
      const result = errors.length
        ? "Incidencias"
        : path === "complete"
          ? "Completado"
          : "Validado";
      const h = await first(
        db,
        "SELECT views FROM guidance WHERE user_id=? AND scope=? AND case_id=?",
        user.userId,
        scope,
        c.id,
      );
      const stamp = now();
      await run(
        db,
        "INSERT INTO attempts(id,user_id,scope,case_id,result,details,answers,reflection,guidance_views,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
        id,
        user.userId,
        scope,
        c.id,
        result,
        JSON.stringify(errors.length ? errors : [c.why]),
        JSON.stringify(d.values),
        d.reflection,
        h?.views || 0,
        stamp,
      );
      // No borrar un borrador que otro dispositivo haya actualizado después de este intento.
      if (path === "complete")
        await run(
          db,
          "DELETE FROM drafts WHERE user_id=? AND scope=? AND case_id=? AND version=?",
          user.userId,
          scope,
          c.id,
          Number(body.version) || 0,
        );
      return json({
        errors,
        event: {
          id: c.id,
          eventId: id,
          date: stamp,
          result,
          details: errors.length ? errors : [c.why],
          answers: d.values,
          reflection: d.reflection,
          guidanceViews: h?.views || 0,
          origin: "server",
        },
      });
    }
    fail(404, "Operación no disponible.");
  } catch (e) {
    if (e instanceof ApiError) return json({ error: e.message }, e.status);
    console.error("Aula API", e?.name || "Error");
    return json(
      {
        error:
          "No se ha podido completar la operación. Tus datos locales se conservan. Inténtalo de nuevo.",
      },
      500,
    );
  }
}
