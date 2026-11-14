import { getUser } from '@netlify/identity';
import { getDatabase } from '@netlify/database';
import { handle } from '../../server/service.mjs';
import { withTransaction } from '../database.mjs';
export default async function api(request) {
  try {
    const identity = await getUser();
    // getUser() ya verifica la sesión; confirmedAt puede faltar en sesiones OAuth/JWT.
    const user = identity?.id && identity?.email ? {
      userId:identity.id,
      email:identity.email,
      displayName:identity.name || identity.email,
    } : null;
    // La sesión anónima no necesita activar la base de datos.
    if (!user) {
      return handle(request, null, null);
    }
    return await withTransaction(getDatabase().pool, db => handle(request, db, user));
  } catch (error) {
    console.error('Error del servicio del Laboratorio', error.name);
    return Response.json({error:'Servicio temporalmente no disponible. Inténtalo de nuevo.'}, {status:503,headers:{'Cache-Control':'no-store'}});
  }
}
export const config = {path:'/api/*'};
