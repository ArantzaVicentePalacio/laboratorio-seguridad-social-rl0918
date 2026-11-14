import fs from "node:fs";
const root = "public/aula/";
fs.writeFileSync(
  "server/catalog.mjs",
  fs.readFileSync(root + "original-cases.js", "utf8") +
    fs.readFileSync(root + "bank.js", "utf8") +
    fs.readFileSync(root + "legal-bank.js", "utf8") +
    fs.readFileSync(root + "coverage.js", "utf8") +
    fs.readFileSync(root + "delta-bank.js", "utf8") +
    fs.readFileSync(root + "red-bank.js", "utf8") +
    fs.readFileSync(root + "cepross-bank.js", "utf8") +
    fs.readFileSync(root + "sld-bank.js", "utf8") +
    fs.readFileSync(root + "mutua-bank.js", "utf8") +
    "\nexport {cases,groups};\n",
);
const app = fs.readFileSync(root + "app.js", "utf8");
const validationStart = app.indexOf("const norm");
const validationEnd = app.indexOf("function feedbackHTML(");
if (validationStart < 0 || validationEnd <= validationStart)
  throw new Error("No se ha localizado el bloque de validación del cliente.");
fs.writeFileSync(
  "server/validation.mjs",
  app.slice(validationStart, validationEnd) + "\nexport {assess};\n",
);
