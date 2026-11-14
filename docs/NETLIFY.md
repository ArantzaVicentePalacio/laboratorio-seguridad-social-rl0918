# Publicación del Laboratorio en Netlify

Esta preparación utiliza Netlify Identity con Google y Netlify Database (PostgreSQL).

## Configuración en la cuenta propietaria

1. Crear un proyecto nuevo en Netlify con el repositorio del Laboratorio. El archivo `netlify.toml` define la compilación, carpeta pública y funciones. Conectar Git permite publicar también las funciones y las migraciones.
2. En Identity, habilitar el servicio y el registro abierto. Activar Google como proveedor. Preparar el cliente OAuth web en Google Cloud con audiencia externa para permitir otras universidades. Copiar en Google la URL de retorno que indique Netlify. Introducir el identificador y secreto de Google en la configuración de Identity.
3. Configurar la URL del sitio de Identity con la dirección definitiva del Laboratorio. El retorno OAuth a la raíz se dirige a `/acceso/` para procesar la sesión.
4. Crear Netlify Database en Data & Storage. Netlify administra su conexión y aplica la migración en `netlify/database/migrations/` durante la publicación. Revisar el registro de despliegue para confirmar su aplicación.
5. Publicar y acceder con la cuenta Google correspondiente a `vicente@uji.es`. Activar el guardado personal y comprobar el panel docente.
6. Crear un grupo de prueba y aceptar a una segunda cuenta. Completar un supuesto, revisar progreso y una entrega, y repetir desde otro dispositivo.
7. Consultar Usage & billing después de las pruebas para medir el consumo de funciones y base de datos.

La identificación se valida con el SDK oficial en el servidor. Las cabeceras de identidad de ChatGPT enviadas por clientes se ignoran. Se comprueba la confirmación del correo antes de conceder acceso a datos. Los grupos mantienen aprobación docente y las operaciones conservan su control de origen.

## Compilación y comprobación

- `npm ci`
- `node scripts/build-netlify.mjs`
- `node server/test-netlify.mjs`

La compilación crea `dist-netlify` y sustituye los accesos por Google en la versión destinada a Netlify. El módulo de Identity se empaqueta localmente. El servidor reutiliza la validación y los permisos del Laboratorio. PostgreSQL ejecuta cada solicitud dentro de una transacción y serializa las escrituras para conservar versiones e intentos.

## Progreso previo

El dominio nuevo tiene almacenamiento local propio. Antes del cambio, exportar el progreso desde el sitio anterior. La base PostgreSQL empieza vacía. La migración de datos académicos existentes requiere un inventario y una transferencia administrativa verificada entre las identidades anteriores y las nuevas. El programa no fusiona cuentas automáticamente por coincidencia de correo. Los archivos de exportación deben conservarse hasta comprobar la transferencia. Esta preparación no ha trasladado datos del alojamiento anterior.

## Estado de las comprobaciones

Se han ejecutado los recorridos de cuentas, grupos y evaluación sobre PostgreSQL local mediante PGlite, además de compilar el cliente de acceso y la función del servidor. La configuración OAuth, el retorno real desde Google y la base de datos alojada requieren pruebas en el nuevo proyecto Netlify. Su activación necesita acceso a la cuenta propietaria.
