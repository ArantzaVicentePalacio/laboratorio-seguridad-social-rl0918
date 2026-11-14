import { oauthLogin, handleAuthCallback, logout } from '@netlify/identity';
try {
  const result = await handleAuthCallback();
  if (result?.user) location.replace('/aula/#cuenta');
} catch {
  document.getElementById('auth-status').textContent = 'No se ha completado el acceso. Puedes volver a intentarlo.';
}
document.getElementById('google-login').onclick = async () => {
  try { await oauthLogin('google'); }
  catch { document.getElementById('auth-status').textContent = 'No se ha podido iniciar Google. Revisa la configuración de acceso del Laboratorio.'; }
};
document.getElementById('logout').onclick = async () => {
  try { await logout(); location.replace('/aula/'); }
  catch { document.getElementById('auth-status').textContent = 'No se ha podido cerrar la sesión. Inténtalo de nuevo.'; }
};
