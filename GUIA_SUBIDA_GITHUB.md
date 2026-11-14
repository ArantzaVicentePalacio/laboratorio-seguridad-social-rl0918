# Preparación de GitHub — Laboratorio de Seguridad Social RL0918

Este paquete contiene la versión V2 del **código fuente**, preparada con los archivos en la raíz del repositorio (no dentro de una subcarpeta `proyecto`).

## Qué se ha comprobado

- Se excluyó `.openai/hosting.json`, que identifica un proyecto de alojamiento anterior y no es necesario para el repositorio de Netlify.
- Se realizó una búsqueda automatizada de patrones habituales de secretos; no se encontraron claves privadas ni tokens en los archivos de texto.
- Los secretos auténticos deben definirse como variables de entorno de Netlify, nunca en GitHub.
- El paquete contiene archivos de código, configuración, migraciones SQL y recursos de los seis módulos.

## Advertencias

- La comprobación automática **no garantiza** ausencia absoluta de información sensible.
- Aún falta la compilación completa, las pruebas reales de OAuth y de PostgreSQL, y la auditoría de roles y protección de datos.
- No suba este archivo ZIP como un solo archivo al repositorio: hay que incorporar los archivos descomprimidos.
- No cambie la web de ChatGPT Sites ni despliegue en Netlify antes de verificar la nueva versión.

## Método recomendado en Windows: GitHub Desktop

1. Instalar GitHub Desktop desde https://desktop.github.com/ e iniciar sesión.
2. `File` > `Clone repository`, seleccionar el repositorio privado recién creado y pulsar `Clone`.
3. Descomprimir este ZIP. Copiar **el contenido de la carpeta descomprimida** dentro de la carpeta local clonada (no copiar la carpeta contenedora).
4. Verificar que `netlify.toml` y `package.json` quedan directamente en la raíz clonada.
5. En GitHub Desktop, revisar cambios, escribir un mensaje de confirmación, pulsar `Commit to main` y después `Push origin`.
6. Comprobar en github.com que aparecen `netlify.toml`, `package.json`, `netlify/`, `public/` y `server/`.

No conectar ni publicar automáticamente en Netlify hasta realizar las pruebas de despliegue.
