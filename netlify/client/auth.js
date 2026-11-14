import { oauthLogin, handleAuthCallback, getUser, logout } from '@netlify/identity';
const status = document.getElementById('auth-status');
const loginButton = document.getElementById('google-login');
const logoutButton = document.getElementById('logout');

async function initialize() {
  try {
    // Procesar primero el retorno OAuth para establecer las cookies de sesión.
    const callback = await handleAuthCallback();
    const user = callback?.user || await getUser();
    if (user?.id) {
      status.textContent = 'Identificación completada. Abriendo el laboratorio…';
      location.replace('/aula/#cuenta');
      return;
    }
    if (location.hash.includes('access_token=') || location.hash.includes('error=')) {
      status.textContent = 'Google ha respondido, pero no se ha podido establecer la sesión. No vuelvas a introducir tus credenciales; comunica este mensaje para revisar el retorno.';
    }
  } catch (error) {
    console.error('Error al completar el acceso:', error?.name || 'desconocido');
    status.textContent = 'No se ha completado el acceso. Comprueba si Chrome permite las cookies de este sitio.';
  }
}

loginButton.onclick = async () => {
  try {
    loginButton.disabled = true;
    status.textContent = 'Abriendo Google…';
    await oauthLogin('google');
  } catch (error) {
    loginButton.disabled = false;
    status.textContent = 'No se ha podido iniciar Google. Comprueba la configuración de Identity.';
  }
};
logoutButton.onclick = async () => {
  try {
    await logout();
    location.replace('/aula/');
  } catch {
    status.textContent = 'No se ha podido cerrar la sesión. Inténtalo de nuevo.';
  }
};
await initialize();
