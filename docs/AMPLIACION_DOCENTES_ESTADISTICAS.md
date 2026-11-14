# Ampliación de docentes y estadísticas — versión de pruebas

## Funcionalidad incorporada

- Un usuario autenticado puede activar su perfil docente desde «Mi cuenta y grupos»; no hace falta pedir invitación al titular del laboratorio. La activación se realiza mediante `POST /api/teacher/enable` y requiere una cuenta previamente activada.
- La autorización de operaciones docentes sigue comprobando en el servidor que el grupo pertenece a la cuenta docente (`owner_id`). Conocer un código de grupo no permite acceder a datos individuales.
- La cuenta docente original sigue reconocida por compatibilidad con el proyecto exportado. Este reconocimiento debe sustituirse por una administración de roles más formal antes de una publicación institucional.
- Se incorpora `GET /api/admin/summary` y el panel `/estadisticas/`, con totales agregados de cuentas, docentes, grupos, intentos, entregas y actividades, y totales por módulo. No expone respuestas ni datos identificativos.
- El acceso al panel global está **denegado por defecto**. Solo funciona cuando la variable de entorno de Netlify `LAB_ADMIN_EMAILS` contiene una lista de correos autorizados, separados por comas. Nunca introduzcas esta variable en el navegador; se configura en el servidor.

## Base de datos

La migración incremental `netlify/database/migrations/202611140002_teacher_profiles.sql` crea la tabla `teacher_profiles`. La migración inicial se conserva intacta.

## Limitaciones y precauciones

1. Falta verificar despliegue real y ejecución de las migraciones en Netlify; **NO publicar para alumnado todavía**.
2. La estadística incluye **solo registros guardados con cuenta**, no la práctica local anónima ni accesos sin registro. Las visitas se consultan por separado con herramientas de analítica apropiadas y consentimiento cuando corresponda.
3. Un usuario registrado puede autodeclararse docente. Aunque está aislado de grupos ajenos, antes de la evaluación oficial debe evaluarse un procedimiento de validación de la condición docente.
4. No hay aún un procedimiento completo de exportación/supresión de datos, retención por institución o acuerdo de corresponsabilidad/encargo de tratamiento.
5. Si se comparte con otras universidades, deben acordarse los usos docentes, finalidades y avisos de privacidad; la estructura de permisos por grupo es una primera barrera técnica, no una evaluación de cumplimiento RGPD.
6. Se necesita probar el flujo real de Netlify Identity y PostgreSQL con usuario docente y estudiante antes de abrir el acceso.
7. La página `/estadisticas/` no debe incluirse en el menú público; el servidor rechaza los datos si falta autorización, aunque la página pueda visitarse.

## Pruebas ejecutables

`node server/test-service.mjs`
`node server/test-assessment.mjs`
`node server/test-mutua.mjs`
`node server/test-delta.mjs`
`node server/test-cepross.mjs`
`node server/test-red.mjs`
`node server/test-sld.mjs`
`node server/test-coverage.mjs`

El ensayo de PostgreSQL requiere instalar dependencias y ejecutar `node server/test-netlify.mjs`.
