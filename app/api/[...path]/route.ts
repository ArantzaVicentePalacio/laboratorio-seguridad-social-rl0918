import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {handle} from '../../../server/service.mjs';
export const dynamic='force-dynamic';
async function api(request:Request){return handle(request,env.DB,await getChatGPTUser());}
export const GET=api;
export const POST=api;
