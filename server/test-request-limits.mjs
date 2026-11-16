import assert from 'node:assert/strict';
import { handle } from './service.mjs';

const url = 'https://aula.example/api/activate';
const user = {userId:'security-test', email:'security@example.invalid', displayName:'Prueba'};
async function check(body, status, extraHeaders = {}) {
  const request = new Request(url, {
    method: 'POST',
    headers: {Origin:'https://aula.example','Content-Type':'application/json',...extraHeaders},
    body,
  });
  const response = await handle(request, null, user);
  assert.equal(response.status, status, await response.text());
}
// Rechazo antes de analizar un JSON que supera el límite en bytes.
await check(JSON.stringify({name:'x'.repeat(500001)}), 413);
// Caracteres multibyte: medir bytes, no caracteres JavaScript.
await check(JSON.stringify({name:'á'.repeat(260000)}), 413);
// Content-Length no debe ser la única comprobación, pero permite rechazo temprano.
await check('{}', 413, {'Content-Length':'999999'});
// Carga con tamaño permitido y sintaxis JSON inválida.
await check('{', 400);
console.log('Límites de peticiones: exceso de bytes, UTF-8, longitud declarada y JSON inválido comprobados.');
