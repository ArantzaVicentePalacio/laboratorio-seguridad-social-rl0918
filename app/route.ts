export function GET(request: Request) { return Response.redirect(new URL('/aula/index.html', request.url),302); }
