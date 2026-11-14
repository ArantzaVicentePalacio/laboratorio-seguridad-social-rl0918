import fs from 'node:fs/promises';
import { build } from 'esbuild';
await fs.rm('dist-netlify', {recursive:true,force:true});
await fs.cp('public/aula', 'dist-netlify/aula', {recursive:true});
const accountPath = 'dist-netlify/aula/account.js';
let account = await fs.readFile(accountPath,'utf8');
account = account.replaceAll('/signin-with-chatgpt?return_to=%2Faula%2Findex.html%23cuenta','/acceso/')
  .replaceAll('/signout-with-chatgpt?return_to=%2Faula%2Findex.html','/acceso/?salir=1')
  .replaceAll('Entrar con ChatGPT','Continuar con Google')
  .replaceAll('cuenta ChatGPT','cuenta de Google')
  .replaceAll('identificación de ChatGPT','identificación de Netlify Identity (Google)')
  .replaceAll('El acceso usa la identificación de ChatGPT.', 'El acceso utiliza Netlify Identity con Google.')
  .replaceAll('https://openai.com/policies/privacy-policy/','https://www.netlify.com/privacy/');
await fs.writeFile(accountPath,account);
let tutorial = await fs.readFile('dist-netlify/aula/tutorial.js','utf8');
await fs.writeFile('dist-netlify/aula/tutorial.js',tutorial.replaceAll('Entrar con ChatGPT','Continuar con Google'));
await fs.writeFile('dist-netlify/index.html', `<!doctype html><html lang="es"><meta charset="utf-8"><title>Laboratorio de Seguridad Social</title><script>location.replace((/(?:access_token|refresh_token|confirmation_token|recovery_token|invite_token|error)=/.test(location.hash)) ? '/acceso/' + location.hash : '/aula/' + location.hash)</script><a href="/aula/">Abrir el Laboratorio</a></html>`);
await fs.cp('netlify/admin', 'dist-netlify/estadisticas', {recursive:true});
await fs.mkdir('dist-netlify/acceso',{recursive:true});
await fs.writeFile('dist-netlify/acceso/index.html', `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acceso · Laboratorio de Seguridad Social</title><link rel="stylesheet" href="/aula/style.css"><style>main{margin:0 auto;max-width:650px;padding:30px}button{min-height:44px}</style><main><h1>Laboratorio de Seguridad Social</h1><p>Accede con tu cuenta de Google para guardar tu progreso y participar en un grupo docente.</p><button id="google-login">Continuar con Google</button><button id="logout" hidden>Cerrar sesión</button><p id="auth-status" role="status"></p><p><a href="/aula/">Volver a la consola</a></p></main><script>document.getElementById(new URLSearchParams(location.search).has('salir')?'logout':'google-login').hidden=false;if(location.search.includes('salir'))document.getElementById('google-login').hidden=true;</script><script type="module" src="/acceso/auth.js"></script></html>`);
await build({entryPoints:['netlify/client/auth.js'],outfile:'dist-netlify/acceso/auth.js',bundle:true,format:'esm',target:'es2022'});
console.log('Versión para Netlify preparada en dist-netlify');
