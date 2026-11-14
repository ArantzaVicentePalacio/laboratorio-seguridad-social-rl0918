let deferredAulaInstall=null;
function closeMobileMenu(){const button=document.getElementById('mobile-menu');if(!button)return;document.body.classList.remove('menu-open');button.setAttribute('aria-expanded','false');}
const mobileMenu=document.getElementById('mobile-menu');
mobileMenu.onclick=()=>{const open=mobileMenu.getAttribute('aria-expanded')!=='true';mobileMenu.setAttribute('aria-expanded',String(open));document.body.classList.toggle('menu-open',open)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open')){closeMobileMenu();mobileMenu.focus()}});
document.getElementById('main-navigation').addEventListener('click',e=>{if(e.target.closest('a'))closeMobileMenu()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredAulaInstall=e;bindMobileHelp()});
window.addEventListener('appinstalled',()=>{deferredAulaInstall=null;const b=document.getElementById('native-install');if(b)b.hidden=true;const status=document.getElementById('install-status');if(status)status.textContent='Acceso instalado en este dispositivo.'});
function bindMobileHelp(){const button=document.getElementById('native-install');if(!button)return;button.hidden=!deferredAulaInstall;button.onclick=async()=>{const prompt=deferredAulaInstall;if(!prompt)return;button.disabled=true;try{await prompt.prompt();const choice=await prompt.userChoice;document.getElementById('install-status').textContent=choice.outcome==='accepted'?'Instalación aceptada.':'Puedes seguir usando el aula desde el navegador.';}catch{document.getElementById('install-status').textContent='Utiliza la opción Añadir a pantalla de inicio del navegador.';}finally{deferredAulaInstall=null;button.hidden=true;button.disabled=false}}}

document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();closeMobileMenu();const content=document.getElementById('app');content.focus();content.scrollIntoView({block:'start'})});
