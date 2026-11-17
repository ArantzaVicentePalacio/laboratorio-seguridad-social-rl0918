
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
  loginButton.disabled = true;
  status.textContent = 'Abriendo Google…';

  try {
    await oauthLogin('google');
  } catch (error) {
    console.error('Error al iniciar Google:', error?.name || 'desconocido');

    // Antes de mostrar un error, comprobar si ya existe una sesión válida.
    try {
      const user = await getUser();

      if (user?.id) {
        status.textContent = 'Identificación completada. Abriendo el laboratorio…';
        location.replace('/aula/#cuenta');
        return;
      }
    } catch (sessionError) {
      console.warn(
        'No se ha podido comprobar la sesión:',
        sessionError?.name || 'desconocido'
      );
    }

    loginButton.disabled = false;
    status.textContent =
      'No se ha podido abrir el acceso con Google. Inténtalo de nuevo. Si el problema continúa, comunica la incidencia.';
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
