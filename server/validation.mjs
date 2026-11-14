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

export {assess};
