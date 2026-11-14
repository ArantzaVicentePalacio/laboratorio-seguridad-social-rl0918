# Herramientas docentes de Seguridad Social I · RL0918

Documento de trabajo para el siguiente semestre. Autora y desarrolladora: Profa. Dra. Arántzazu Vicente-Palacio (UJI-Castellón). Desarrollo con asistencia de IA generativa.

## Decisión

Mantener publicado el laboratorio TGSS, consolidar la entrada y el uso móvil y desarrollar los módulos sucesivamente. La existencia de una página de alcance no implica que esté implementado su simulador. El Escritorio del Gestor y el selector de circuitos son navegación docente con reglas explícitas, no agentes generativos.

## Orden de desarrollo

1. Base común: Escritorio del Gestor, navegación táctil, iconos, instrucciones de acceso y enlaces. Estado: implementado en esta versión. Las cuentas, grupos y actividades de TGSS se conservan.
2. Delt@: primera ampliación funcional. Separar PAT, RATSB, altas/fallecimientos y comunicación urgente; contemplar recaídas, territorio competente y calendario aplicable. Diseñar al menos 35 supuestos variados y progresivos y sus fundamentos antes de habilitarlo como disponible.
3. RED / SILTRA: datos económicos de IT y respuestas, diferenciando recepción de FIE/FIER y transmisión FDI. Conectar casos con el módulo de accidentes; cotización RLC/RNT en una fase posterior.
4. CEPROSS: roles de entidad gestora/mutua y empresa; puesto, exposición y antecedentes; comunicación inicial y cumplimentación. No convertir una sospecha en una calificación automática.
5. Mutua: cobertura, circuito asistencial, documentación y pago directo. Integrar las discrepancias con el procedimiento ante INSS, sin atribuir a la mutua competencias de resolución ajenas.
6. Casos integrados: un expediente ficticio, distintas actuaciones; cada módulo conservará su intervención y justificante. Incorporar seguimiento por cuenta y grupo antes de habilitar evaluación en cada módulo nuevo. La sincronización actual de TGSS no se presenta como ya extendida a simuladores futuros.

## Ajustes al documento de partida

- IMPORT@SS no engloba todo Sistema RED ni toda la gestión empresarial; el módulo actual se llama laboratorio TGSS y reúne una selección docente de actos de encuadramiento.
- Delt@: no imponer una multa automáticamente por superar una fecha ni copiar una cuantía histórica sin revisar la infracción, gravedad, redacción y graduación aplicables. Un plazo ordinario no sustituye la comunicación urgente. Revisar en fuentes oficiales los requisitos de urgencia y las particularidades territoriales.
- CEPROSS: la Orden TAS/1/2007, arts. 3 y 6, atribuye la transmisión a entidad gestora/mutua; establece diez días hábiles desde diagnóstico para comunicación inicial y cinco desde aquella para completar datos. No enseñar un único plazo empresarial universal desde cualquier requerimiento.
- RED: RD 625/2014, art. 7, en su redacción vigente: recepción administrativa, transmisión inmediata y máximo de tres días hábiles desde la recepción de la baja, con delimitación de colectivos sujetos a RED. No pedir copia en papel entregada por el trabajador.
- Mutua: no convertir el volante en condición que retrase atención urgente. La determinación de contingencia se tramita ante el INSS.
- Prestaciones: no aplicar una fórmula universal de IT sin delimitar régimen, modalidad de trabajo, situación especial, hechos y mejoras convencionales. Mantener separados encuadramiento, declaración, gestión y cálculo.

## Uso de IA

El núcleo de plazos, competencias, validaciones y cálculo será determinista y verificable. La IA generativa puede incorporarse después para diálogo o retroalimentación formativa con fuentes controladas, sin sustituir la calificación docente ni inventar una resolución administrativa. Su activación requerirá configurar un proveedor y credenciales de servidor; esta versión no realiza llamadas generativas ni crea gastos de API.

## Criterios para habilitar cada nuevo simulador

- Banco progresivo y revisión jurídica a la fecha de los hechos, roles y fuentes visibles.
- Formularios, incidencias, subsanación y justificantes que sean expresamente docentes.
- Progreso personal entre dispositivos y seguimiento docente separados y autorizados.
- Verificación técnica y de permisos; pruebas docentes del recorrido completo y prueba real en iPhone/Android.
- Tutorial actualizado en el aula y descargable.
- Sin datos personales reales ni conexión con administraciones. No se copia una interfaz oficial como si fuera el servicio real.

## Verificación de esta versión

Navegación y formularios inspeccionados en escritorio y marcos de 360/390 px. Menú abre/cierra y se cierra al navegar; formulario de inscripción sin desbordamiento horizontal y campos a 16 px. Manifest e iconos preparados. Sin service worker ni caché de expedientes o respuestas autenticadas. Queda pendiente probar la incorporación a pantalla de inicio y la autenticación en dispositivos físicos.
