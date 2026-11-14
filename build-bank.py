from pathlib import Path
import json
ROOT=Path(__file__).parent
# Cada fila define un problema distinto; los identificadores y la empresa de fondo son ficticios.
raw={}
raw['inscripcion']='''
Primera tienda|Abre una librería sin inscripción empresarial previa y contratará a una dependienta.|Solicitar inscripción antes de contratar|La inscripción empresarial precede al inicio de la actividad con personal.
Empresaria individual|Una traductora ya está en RETA, pero nunca ha contratado a nadie y ahora incorpora un administrativo.|Inscribir a la empresaria como empleadora|El alta personal en RETA no sustituye su inscripción como empleadora.
Asociación con personal|Una asociación sin ánimo de lucro contrata a su primer trabajador asalariado.|Solicitar inscripción de la asociación|La ausencia de ánimo de lucro no elimina las obligaciones como empleadora.
Nombre comercial|El rótulo es Papelería Campus; la escritura identifica a Aula Papel SL.|Usar la razón social de la escritura|El nombre comercial no sustituye la identificación jurídica del empresario.
Primer CCC|Una sociedad nueva pide que se copie el CCC de la asesoría que la representa.|Solicitar un CCC propio|El CCC de la asesoría no identifica a la empresa cliente.
Solicitud sin plantilla inmediata|La sociedad ultima su apertura; la primera contratación comenzará el mes próximo.|Preparar inscripción previa a la contratación|Planificar la inscripción evita iniciar la prestación sin encuadramiento empresarial.
NIF mal transcrito|La tarjeta fiscal y la escritura coinciden, pero el borrador contiene el NIF de otra sociedad.|Corregir el NIF conforme a la tarjeta fiscal|Debe identificarse al empleador real y no a otra persona jurídica.
Sociedad y administradora|El formulario usa el DNI de la administradora en el campo de identificación de la sociedad.|Identificar a la sociedad con su NIF|La representación y la titularidad empresarial son planos distintos.
Fecha de apertura|La inauguración comercial será posterior al primer día de trabajo de la plantilla.|Tomar el inicio del trabajo como referencia|No se puede esperar a la inauguración para cumplir las obligaciones previas.
Empresa ya inscrita|La base del expediente confirma que la misma sociedad ya está inscrita y tiene CCC activo.|Consultar la inscripción existente|No procede duplicar una inscripción ya existente.
Representación no acreditada|Una gestoría presenta la inscripción, pero no consta título de representación.|Acreditar la representación antes de continuar|La actuación por tercero exige justificar la representación por la vía procedente.
Documento ilegible|La copia de identificación fiscal no permite leer el NIF y no hay otro documento válido.|Aportar documento legible|No debe completarse por conjetura un dato identificativo no acreditado.
Domicilios distintos|La escritura señala domicilio social en Castellón; una factura muestra un almacén en Vila-real.|Distinguir domicilio legal y centro de trabajo|Un local de actividad no cambia por sí solo el domicilio legal.
Otra provincia|La empresa ya inscrita abre un centro con personal en otra provincia y consulta su encuadramiento.|Revisar la asignación de CCC para el nuevo centro|La inscripción previa no exime de comprobar las cuentas necesarias para la nueva actividad territorial.
Segunda actividad|La misma entidad mantiene su actividad original y añade otra actividad económica diferenciada.|Revisar actividad y cuentas necesarias|Hay que identificar las actividades y comprobar su tratamiento de cotización.
Protección profesional|La solicitud no contiene los datos de la entidad que cubre las contingencias profesionales.|Completar la opción de cobertura procedente|La formalización de la cobertura forma parte de la inscripción empresarial.
Entidad equivocada|La documentación de cobertura pertenece a una sociedad distinta del mismo grupo.|Aportar cobertura de la empresa solicitante|La pertenencia a un grupo no intercambia la identidad de las empresas.
Sociedades del grupo|La matriz está inscrita; una filial con NIF propio contrata por primera vez.|Inscribir a la filial empleadora|Cada persona jurídica empleadora debe quedar correctamente identificada.
Alta censal tributaria|La empresa aporta su declaración censal en Hacienda y considera que ya está inscrita en TGSS.|Tramitar también la inscripción en TGSS|El alta tributaria no sustituye el encuadramiento ante la Seguridad Social.
Falta actividad económica|El borrador solo dice servicios; el expediente describe reparación de bicicletas.|Precisar la actividad económica real|La actividad debe corresponder a los hechos y no a una descripción vacía.
Cambio de denominación|Una sociedad ya inscrita cambia solo su denominación, manteniendo personalidad y NIF.|Comunicar variación de denominación|El cambio de nombre de la misma entidad no exige tratarla como un nuevo empresario.
Cambio de domicilio legal|La misma sociedad traslada su domicilio legal y continúa con la misma plantilla.|Comunicar variación de domicilio empresarial|La modificación debe comunicarse conservando la identidad empresarial.
Sucesión con nuevo titular|Se transmite una empresa a una sociedad adquirente que nunca estuvo inscrita como empleadora.|Revisar sucesión e inscripción del nuevo titular|La sucesión exige reflejar la nueva titularidad y la inscripción que corresponda.
Adquirente inscrito|La adquirente ya figura inscrita y recibe la actividad de otra empresa.|Revisar la anotación de la sucesión|No se debe presumir una primera inscripción de quien ya está inscrito.
Cese temporal|La empresa suspende temporalmente toda su actividad y no tiene trabajadores; pretende pedir una nueva inscripción.|Comunicar el cese temporal y revisar la cuenta|Un cese temporal no equivale a crear otra persona jurídica.
Cese definitivo|La sociedad termina definitivamente su actividad y debe cerrar su expediente empresarial.|Comunicar cese y bajas que correspondan|La comunicación empresarial y los movimientos de trabajadores deben coordinarse.
Actividad ya iniciada|La primera trabajadora comenzó ayer y la empresa omitió su inscripción.|Regularizar sin falsear la fecha de inicio|La presentación tardía no se corrige inventando un comienzo futuro.
Solicitud repetida|Consta un justificante de presentación pendiente de resolver y se propone presentar otra inscripción idéntica.|Consultar el expediente ya presentado|Primero debe comprobarse el estado de la solicitud para evitar duplicidades.
Petición de subsanación|TGSS ha requerido un documento identificativo concreto dentro de un expediente abierto.|Subsanar en el expediente existente|La respuesta debe vincularse al requerimiento y no abrir un expediente inconexo.
Cobertura sin decisión|Dos propuestas de mutuas figuran en el expediente; no hay opción de la empresa acreditada.|Obtener la opción de cobertura de la empresa|El gestor no debe inventar una elección empresarial no documentada.
NIF y titularidad contradictorios|La escritura identifica a una entidad y la tarjeta fiscal a otra; además, la primera contratación es inminente.|Aclarar la identidad antes de presentar|La urgencia no permite presentar datos incompatibles sobre el empleador.
Cambio de nombre y sucesión|El borrador trata una compraventa de actividad entre dos NIF distintos como simple cambio de denominación.|Tratar el cambio de titularidad como sucesión|Cambiar de empleador no equivale a renombrar la misma persona jurídica.
Tres centros y dos provincias|Una sociedad nueva inicia personal en tres centros repartidos entre dos provincias.|Planificar inscripción y cuentas por centros|Deben coordinarse identidad, actividad y distribución de las cuentas antes de los movimientos de plantilla.
Inscripción y primer alta|La empresa carece de inscripción y la trabajadora de NUSS; se pretende comunicar directamente un alta.|Coordinar inscripción, NUSS y alta|La tramitación exige ordenar los identificadores empresariales y personales antes del alta correspondiente.
'''
raw['afiliacion']='''
Primer empleo sin número|Una persona adulta va a trabajar por primera vez y la consulta confirma que nunca tuvo NUSS.|Solicitar NUSS propio|El identificador debe pertenecer a la persona que se incorpora.
Número olvidado|La persona trabajó hace años, pero no recuerda su número.|Consultar o acreditar el NUSS existente|Olvidar el número no justifica solicitar uno nuevo.
Seguro Escolar|La persona nunca trabajó, pero su área personal muestra un NUSS asociado al Seguro Escolar.|Utilizar el NUSS ya asignado|El número puede existir antes del primer empleo.
Cambio de provincia|Una trabajadora pasa de Valencia a Castellón y cree necesitar otro NUSS.|Mantener el número existente|El cambio de provincia no genera una identidad nueva en el sistema.
Segundo empleador|Una persona ya afiliada empieza en otra empresa.|Conservar NUSS y tramitar el alta correspondiente|Cada relación laboral no exige una nueva afiliación.
Tarjeta sanitaria|La ficha solo contiene el código de tarjeta sanitaria autonómica y no consta consulta del NUSS.|Comprobar el NUSS antes de tramitar|Los códigos sanitarios no deben intercambiarse sin comprobar su naturaleza.
Número de un familiar|La documentación incluye únicamente el NUSS de la madre y se pretende copiarlo.|Solicitar o localizar el NUSS del interesado|El identificador de un familiar no sustituye al propio.
Primer número con NIE|Una persona extranjera tiene NIE e identidad acreditados, pero carece de NUSS.|Solicitar NUSS con sus datos acreditados|El documento identificativo debe corresponder a la persona solicitante.
Consulta de acreditación|El NUSS existe y solo se necesita demostrarlo ante la empresa.|Obtener acreditación del NUSS|La acreditación y la asignación de un nuevo número son actuaciones distintas.
Error en apellido|El NUSS es correcto, pero el apellido está mal registrado según el DNI vigente.|Corregir el dato identificativo conservando NUSS|Un error nominal no se solventa duplicando el número.
Cambio de NIE a DNI|La persona obtuvo DNI y conserva un NUSS ligado a su anterior NIE.|Comunicar el cambio de documento|Debe mantenerse la continuidad de la identidad personal.
Fecha de nacimiento incorrecta|El documento de identidad muestra una fecha distinta de la base TGSS.|Solicitar rectificación de la fecha|La fecha debe corregirse mediante los documentos que acreditan el dato.
NUSS y CCC intercambiados|En la ficha se ha anotado el CCC empresarial como número personal.|Sustituirlo por el NUSS del interesado|El CCC identifica una cuenta empresarial y no a una persona trabajadora.
Solicitud sin documento|No se aporta documento de identidad ni existe consulta verificable de la identidad.|Completar la identificación del solicitante|No cabe asignar identidad por los datos de un tercero.
Nombre incompleto|El documento recoge dos apellidos y el formulario omite el segundo.|Completar los apellidos acreditados|Debe mantenerse la correspondencia con el documento identificativo.
Dos homónimos|Dos candidatos tienen el mismo nombre; sus documentos de identidad son diferentes.|Distinguir por identidad y NUSS propios|La coincidencia nominal no permite compartir ni intercambiar números.
Sin identificación electrónica|Una persona adulta sin NUSS no dispone de Cl@ve ni certificado y quiere usar SMS.|Utilizar la vía documental habilitada|Sin NUSS no puede identificarse por SMS para obtenerlo; existe vía documental específica.
Domicilio antiguo|La solicitud de primer NUSS usa un domicilio anterior pese a constar el actual.|Comunicar el domicilio habitual actual|La asignación debe apoyarse en los datos vigentes del solicitante.
Contacto de la asesoría|La ficha de primer número contiene por error el teléfono personal de la gestora.|Revisar los datos de contacto del interesado|La representación no convierte los contactos del gestor en los personales del titular.
Solicitud pendiente|Hay justificante de una petición de NUSS aún no resuelta y se propone repetirla.|Consultar la solicitud en curso|Debe evitarse multiplicar peticiones sin comprobar el estado previo.
Posible duplicidad|A una misma identidad parecen asociados dos números; no consta resolución aclaratoria.|Solicitar revisión de la posible duplicidad|El estudiante no puede elegir arbitrariamente ni fusionar números por su cuenta.
Número ajeno detectado|La acreditación aportada pertenece a otro documento de identidad.|Requerir acreditación del titular correcto|Antes del alta hay que asegurar la correspondencia entre persona e identificador.
Representante sin título|Un tercero pretende solicitar el NUSS de una persona adulta sin acreditar representación.|Acreditar representación o actuar el titular|Conocer los datos personales no basta para representar a otra persona.
Menor no emancipado|La solicitud documental corresponde a un menor no emancipado y solo firma un amigo.|Canalizar mediante progenitor o tutor acreditado|La vía documental del servicio exige intervención y documentación de la representación legal.
Menor emancipado|La persona menor emancipada utiliza la vía sin identificación electrónica y no aporta acreditación de emancipación.|Aportar la acreditación de emancipación|El servicio pide ese documento adicional en dicha vía.
NUSS sin trabajo|Se ha asignado NUSS para una gestión personal, pero nunca hubo actividad incluida.|Distinguir asignación de primera afiliación laboral|Obtener número no demuestra por sí solo el inicio de una actividad laboral.
Vuelta desde otro régimen|La persona tuvo actividad autónoma y ahora firma su primer contrato por cuenta ajena.|Mantener NUSS y tramitar alta en el nuevo régimen|La afiliación es única aunque cambie el régimen de actividad.
Pluriempleo|Dos empresas requieren simultáneamente los datos de una persona ya afiliada.|Usar el mismo NUSS en ambas relaciones|La pluralidad de empleadores no multiplica la afiliación personal.
Identidad incongruente|La fecha y el nombre del documento no coinciden con la acreditación de NUSS adjunta.|Aclarar la discordancia antes del alta|No basta un número con formato correcto si no corresponde al titular.
Primer empleo iniciado|La empresa permitió trabajar sin verificar NUSS ni comunicar el alta correspondiente.|Regularizar identidad y alta con los hechos reales|Obtener el número después no convierte automáticamente el trabajo anterior en alta correcta.
Cadena documental|Constan NIE antiguo, DNI actual y dos certificados; uno corresponde a otra persona.|Relacionar documentos de la misma persona|Hay que reconstruir la identidad acreditada y excluir el certificado ajeno.
Duplicidad y cambio de nombre|La interesada cambió legalmente de nombre y aparecen dos registros sin aclaración.|Solicitar revisión y acreditar continuidad de identidad|El cambio nominal no autoriza a crear otra afiliación ni a fusionar registros unilateralmente.
NUSS, afiliación y alta|Una empresa cree que el justificante de NUSS sustituye al alta de la primera contratación.|Coordinar identificador y alta de la actividad|El número, la primera inclusión y el alta laboral cumplen funciones distintas.
Expediente sin certeza|Un correo afirma que nunca hubo NUSS, pero existe una acreditación con la misma identidad.|Comprobar el registro existente antes de solicitar|La evidencia documental debe contrastarse antes de crear una petición incompatible.
'''
raw['alta']='''
Alta previa ordinaria|El contrato y el calendario fijan inicio el 16 de noviembre; se presenta el día 13.|Comunicar alta previa con inicio real|La fecha de trabajo y la de presentación deben distinguirse.
Jornada parcial|El contrato fija 20 horas semanales frente a una jornada completa comparable de 40.|Declarar jornada del 50 %|La proporción se obtiene de las horas pactadas respecto de la jornada completa de referencia.
NUSS existente|La persona ya trabajó en otra empresa y aporta su acreditación personal.|Usar su NUSS y el CCC del nuevo empleador|Una nueva contratación no exige otro NUSS.
Fecha de firma|El contrato se firma el día 10, pero el trabajo empieza el día 16.|Usar la fecha efectiva de inicio|La firma anticipada no es necesariamente el comienzo de la prestación.
Empresa contratante|El grupo tiene varias sociedades; el contrato lo firma exclusivamente la filial.|Usar el CCC de la filial contratante|El encuadramiento debe corresponder al empleador real.
Primer turno nocturno|El turno comienza el día 16 a las 22 horas y acaba el día 17.|Tomar el día 16 como inicio|La fecha de inicio es la del comienzo del primer turno.
Alta y selección|La persona seleccionada no comenzará hasta la fecha pactada en el contrato.|Comunicar el inicio pactado sin anticipar trabajo ficticio|Ser seleccionado no equivale a haber empezado a trabajar.
Contrato indefinido|La documentación acredita contratación indefinida a jornada completa y el borrador dice temporal.|Corregir la modalidad conforme al contrato|La modalidad comunicada debe concordar con la relación documentada.
Segunda relación simultánea|La persona conserva su trabajo en otra empresa y empieza una nueva relación compatible.|Tramitar alta de la nueva relación|El alta existente con otro empleador no sustituye el alta de esta actividad.
CCC inexistente|La nueva sociedad todavía no tiene asignada cuenta de cotización para la actividad.|Resolver el encuadramiento empresarial antes del alta|No cabe identificar la contratación con una cuenta inventada.
NUSS pendiente|La persona nunca tuvo NUSS y la solicitud está pendiente.|Obtener el identificador antes de completar el alta|Debe identificarse correctamente al trabajador antes del movimiento.
Documento ajeno|La ficha del candidato contiene la acreditación de NUSS de su hermano.|Aclarar la identidad antes de enviar|Los identificadores con formato válido pueden pertenecer a otra persona.
Alta duplicada|El sistema del supuesto confirma que la misma relación ya tiene alta en esa fecha.|Consultar el movimiento existente|Una repetición no crea una segunda relación real.
Inicio aplazado antes de trabajar|Se comunicó un inicio, pero ambas partes acuerdan aplazarlo antes de prestar servicios.|Revisar el movimiento previo y la fecha nueva|Debe ajustarse la situación registrada a los hechos sin simular trabajo inexistente.
Incorporación cancelada|Se comunicó un alta previa y finalmente la persona no llegará a trabajar.|Gestionar la anulación o corrección procedente|Una incorporación no producida no debe tratarse como un cese de trabajo efectivo.
Contrato y cuadrante|El contrato dice día 16, pero un cambio firmado establece inicio el día 18; no hubo trabajo antes.|Usar el inicio modificado acreditado|Debe atenderse al acuerdo vigente y a la prestación real.
Horas contradictorias|El contrato dice 30 de 40 horas; el borrador usa el porcentaje de una plantilla anterior.|Declarar jornada del 75 %|La proporción aplicable surge del contrato de esta persona.
Fecha de nómina|El primer pago se hará el día 30 aunque la prestación empieza el 16.|Declarar el inicio el día 16|La fecha de pago no determina el inicio de la actividad.
Registro de SEPE|La empresa comunicó el contrato al servicio de empleo y considera innecesario el alta.|Comunicar también el alta en TGSS|La comunicación contractual y el encuadramiento son obligaciones diferentes.
Inicio efectivo anterior|La persona empezó el día 12 y la empresa prepara el alta el 16 con fecha de inicio del 16.|Reflejar el inicio real y regularizar|La presentación tardía no legitima ocultar los días ya trabajados.
Sin contrato firmado pero con trabajo|Se acredita prestación dependiente desde el día 12 aunque falta la firma documental.|Regularizar conforme a la prestación acreditada|La ausencia de firma no permite ignorar la actividad que efectivamente existe.
Identidad y jornada erróneas|El borrador mezcla el NUSS de otro candidato y un porcentaje de jornada que no corresponde.|Corregir identidad y jornada antes de enviar|Deben revisarse de forma conjunta los datos personales y laborales.
Documento de extranjero|Consta NIE correcto pero falta aclarar un requisito de habilitación laboral señalado en el expediente.|Revisar los requisitos sin presumir habilitación|Disponer de NUSS o NIE no acredita por sí solo todos los requisitos para trabajar.
Cambio de empleador|La persona deja una sociedad y comienza en otra con NIF diferente; no consta sucesión.|Coordinar los movimientos de ambas relaciones|No basta cambiar el nombre en el registro de la empresa anterior.
Indicio de sucesión|La nueva titular continúa una actividad transmitida y hay documentación de sucesión pendiente de revisar.|Revisar la sucesión antes del movimiento ordinario|No se puede calificar automáticamente toda transmisión como nueva contratación independiente.
Tres jornadas comparables|Un documento general menciona 40 horas, pero el convenio aplicable del supuesto fija 35; se pactan 21.|Declarar jornada del 60 %|Debe utilizarse la jornada completa comparable aplicable al caso.
Error de fecha ya presentado|Tras presentar el alta se descubre una fecha incorrecta; hay prueba del inicio efectivo.|Solicitar la corrección del movimiento presentado|No debe encadenarse una segunda alta para ocultar el error original.
Régimen no aclarado|Se pretende encuadrar por cuenta ajena a quien figura como socio con funciones de dirección sin más datos.|Analizar el encuadramiento antes de tramitar|La denominación del contrato no resuelve por sí sola el régimen aplicable.
Desplazamiento internacional|Un certificado extranjero y una contratación española plantean duda sobre legislación aplicable.|Revisar la legislación aplicable antes del alta|La dimensión internacional exige comprobar las reglas de coordinación correspondientes.
Candidatos intercambiados|Hay dos contratos con fechas distintas y la asesoría ha cruzado los documentos de los candidatos.|Reconstruir cada relación con sus documentos|No deben mezclarse identidad, cuenta, fecha y condiciones de personas diferentes.
Incidencias encadenadas|La empresa no está inscrita, el NUSS está pendiente y el contrato prevé incorporación inmediata.|Ordenar inscripción, identificador y alta|Resolver solo uno de los requisitos no completa el encuadramiento de la relación.
Cambio previo y trabajo anticipado|Se aplazó por escrito la incorporación al 18, pero la prueba de presencia acredita trabajo desde el 16.|Atender al inicio efectivo acreditado|El acuerdo documental no debe utilizarse para negar una prestación anterior probada.
Dos empresas y una sucesión dudosa|El expediente mezcla una nueva contratación con otra persona afectada por transmisión de empresa.|Separar los expedientes y revisar cada título|Los movimientos deben responder a la situación de cada persona y empleador.
Revisión integral del alta|El alta enviada usa NUSS ajeno, CCC de la matriz y fecha del primer pago; los documentos permiten reconstruirlos.|Solicitar corrección integral con soporte documental|La revisión debe abarcar todos los datos incompatibles y conservar trazabilidad.
'''
raw['baja']='''
Dimisión comunicada|La carta fija el último día de relación laboral; se presenta la comunicación al día siguiente.|Comunicar el cese en la fecha real|El día de presentación no sustituye al del cese.
Fin del contrato|Un contrato temporal termina y el expediente acredita que no continúa la prestación.|Tramitar la baja por el cese acreditado|La baja responde a la extinción efectiva de la relación.
Cambio de empresa|La persona deja un empleador y comienza con otro sin sucesión empresarial.|Dar de baja solo la relación extinguida|El movimiento no elimina las demás relaciones de la persona.
Dos trabajos simultáneos|La persona conserva un empleo y extingue el otro.|Comunicar baja solo en la cuenta afectada|Cada relación debe tratarse separadamente.
Fecha de carta|La dimisión se firma el día 10 y fija extinción para el día 16.|Usar el día 16 como cese|La firma del documento y su fecha de efectos no son equivalentes.
Pago posterior|El finiquito se paga después de terminar la relación laboral.|Usar el cese y no el pago como referencia|El pago diferido no prolonga por sí solo la relación.
Turno final|El documento de extinción identifica expresamente el último día de relación, distinto al día de envío.|Conservar la fecha de extinción documentada|Debe respetarse el dato acreditado y separar la presentación.
Baja médica|La persona inicia incapacidad temporal y el contrato continúa vigente.|No tramitar baja por cese laboral|La incapacidad temporal no equivale a extinguir la relación.
Vacaciones ordinarias|La persona disfruta vacaciones y seguirá trabajando al terminarlas.|Mantener el alta de la relación|Un descanso vacacional ordinario no es un cese laboral.
Cambio de turno|La plantilla pasa al turno de tarde sin extinguir contratos.|No comunicar baja por este cambio|Una alteración de horario no acredita extinción de la relación.
Firma sin efectos|Una carta de despido solo es un borrador y no consta decisión notificada ni cese.|Aclarar si existe extinción antes de tramitar|No cabe convertir un borrador en una extinción ya producida.
Nombre de otra persona|El borrador de baja utiliza el NUSS de una compañera con nombre parecido.|Corregir la identidad antes de comunicar|La baja debe afectar exclusivamente a la persona que cesa.
CCC incorrecto|La persona ha cesado en la filial, pero el borrador corresponde a la matriz.|Corregir la cuenta de la relación extinguida|La cuenta determina qué relación se modifica.
Continuación tras término|La fecha prevista del contrato llegó, pero consta que la persona sigue prestando servicios.|Revisar la continuidad y no presumir cese|El vencimiento previsto no prueba una extinción que no ocurrió.
Dimisión revocada|Antes de la fecha prevista, se acepta documentalmente retirar la dimisión y el trabajo continúa.|Mantener la relación conforme a los hechos actuales|No debe ejecutarse una baja apoyada en un documento ya dejado sin efecto.
Fecha ya enviada incorrecta|La baja se presentó con un día erróneo y existe prueba del cese real.|Solicitar corrección del movimiento|La rectificación debe conservar trazabilidad y soporte de los hechos.
Sin justificante de envío|La asesoría guarda una pantalla de borrador, pero no consta presentación de la baja.|Comprobar y completar la presentación|Guardar un formulario no equivale a comunicarlo efectivamente.
Duplicidad de bajas|Ya consta una baja correcta para esa relación y se propone repetirla.|Consultar la baja existente|Debe verificarse el movimiento antes de generar duplicidades.
Prestación por desempleo|La empresa cree que solicitar el desempleo sustituye su comunicación del cese.|Comunicar el cese por el canal correspondiente|La solicitud de una prestación no sustituye las obligaciones de la empresa.
Cambio de jornada|La relación sigue vigente al reducirse la jornada de 40 a 20 horas.|Tramitar la variación que corresponda|La continuidad contractual debe distinguirse de una extinción.
Vacaciones pendientes tras cese|La relación termina, pero el finiquito incluye vacaciones retribuidas no disfrutadas.|Distinguir cese y tratamiento de vacaciones pendientes|Las vacaciones pendientes requieren tratamiento propio y no una fecha ficticia de extinción.
Cese con IT vigente|La relación termina realmente mientras la persona permanece en incapacidad temporal.|Distinguir la baja laboral del proceso médico|La existencia de IT no permite confundir los dos hechos ni sus comunicaciones.
Fallecimiento|El expediente acredita el fallecimiento de la persona trabajadora y la extinción de la relación.|Comunicar el cese acreditado sin solicitar prestaciones por ella|El movimiento de encuadramiento es distinto de las prestaciones de supervivencia.
No incorporación|Se comunicó alta previa, pero la persona nunca inició trabajo ni relación efectiva.|Revisar la anulación o corrección del alta previa|No se debe simular un día de trabajo para después comunicar un cese inexistente.
Reincorporación tras error|La empresa cursó una baja equivocada y la persona no dejó de trabajar.|Solicitar corrección de la baja indebida|Un nuevo alta sin revisar la baja podría dejar un hueco que no existió.
Cese fuera de plazo|El expediente reconoce una comunicación omitida y un cese ocurrido tiempo atrás.|Regularizar con la fecha real y revisar efectos|No corresponde sustituir el cese por la fecha de descubrimiento del error.
Empresa cerrada|La sociedad cesa definitivamente y deben coordinarse los movimientos de toda la plantilla.|Separar bajas de personas y cese empresarial|Cerrar la empresa no sustituye la identificación de cada relación laboral.
Despido impugnado|Existe un despido efectivo y una demanda pendiente; no hay resolución de readmisión.|Distinguir el cese efectivo de la impugnación|La demanda por sí sola no equivale a una readmisión ya ejecutada.
Readmisión acordada|Existe resolución y ejecución de readmisión que exige revisar la situación previamente comunicada.|Revisar movimientos conforme a la readmisión|La regularización debe apoyarse en el contenido de la decisión y su ejecución.
Transmisión empresarial|La plantilla continúa bajo otro titular en una sucesión acreditada, sin cese real de prestación.|Revisar la sucesión y sus movimientos específicos|No debe tratarse sin análisis como una dimisión y nueva contratación.
Documentos contradictorios|La carta fija cese el 16, pero un acuerdo posterior firmado establece el 18 y hubo trabajo hasta ese día.|Usar el cese posterior acreditado|Los documentos deben leerse en su secuencia y contrastarse con los hechos.
Tres relaciones|Una persona cesa en una de tres relaciones simultáneas; el borrador cancela todas.|Limitar la baja a la relación extinguida|El NUSS común no convierte las tres relaciones en una sola.
IT, vacaciones y cese|Una extinción real coincide con IT y vacaciones pendientes en el finiquito.|Separar los hechos y sus tratamientos|La revisión debe distinguir extinción, proceso médico y vacaciones sin inventar continuidad contractual.
Auditoría de baja|La baja enviada afecta al NUSS correcto pero al CCC y fecha de otra empresa.|Rectificar cuenta y fecha con la documentación de cese|La identidad personal correcta no basta si la relación y sus efectos están mal identificados.
'''
raw['variacion']='''
Media jornada|La relación continúa y un acuerdo reduce de 40 a 20 horas la jornada semanal.|Comunicar jornada del 50 %|La modificación de jornada no requiere fingir una extinción.
Ampliación de jornada|Un acuerdo amplía de 20 a 30 horas sobre una jornada completa comparable de 40.|Comunicar jornada del 75 %|Debe declararse la nueva proporción, no el incremento porcentual.
Vuelta a jornada completa|La persona pasa de 25 a 40 horas y la jornada completa comparable es 40.|Comunicar jornada del 100 %|Debe reflejarse la situación vigente desde la fecha pactada.
Fecha del acuerdo|El pacto se firma el día 10 y produce efectos el día 16.|Usar la fecha de efectos del día 16|Firma y efectos pueden diferir.
Cambio de teléfono|Solo cambia el teléfono personal; las condiciones de trabajo continúan iguales.|Actualizar contacto personal|La modificación pertenece al ámbito de datos personales.
Cambio de domicilio|La persona cambia de vivienda, sin cambio de empresa, centro ni contrato.|Actualizar domicilio personal|No existe por este hecho una nueva relación laboral.
Nombre de empresa|La entidad cambia denominación manteniendo NIF y personalidad.|Comunicar variación empresarial de denominación|El cambio de nombre no implica nuevo empleador.
Domicilio empresarial|La sociedad cambia su domicilio legal y conserva la identidad jurídica.|Comunicar variación de domicilio empresarial|No debe confundirse con el domicilio personal de la plantilla.
Cálculo de proporción|Se pactan 28 horas sobre una jornada completa comparable de 35.|Comunicar jornada del 80 %|Debe usarse el denominador propio del supuesto.
Error de porcentaje|Un acuerdo acredita 24 de 40 horas; el borrador usa 24 %.|Comunicar jornada del 60 %|Las horas pactadas no son directamente un porcentaje.
Reducción de 35 a 21|La jornada completa de referencia es 35 y el nuevo pacto es de 21 horas.|Comunicar jornada del 60 %|La comparación se hace con la jornada completa aplicable.
Ampliación parcial de 16 a 32|La jornada completa comparable es de 40 horas y se acuerdan 32.|Comunicar jornada del 80 %|Se comunica el porcentaje resultante y no las horas adicionales.
Cambio de modalidad|La relación temporal se transforma válidamente en indefinida sin interrupción.|Comunicar la transformación que corresponda|La transformación no debe representarse como una extinción ficticia.
NUSS ajeno|El acuerdo afecta a una persona, pero el borrador usa el NUSS de otra.|Corregir identidad antes de comunicar|La modificación debe afectar al titular del acuerdo.
Cuenta de otro centro|El borrador señala una cuenta ajena a la relación que se modifica.|Identificar la relación y cuenta correctas|Una variación no autoriza a modificar la relación de otra cuenta.
Dato ya actualizado|La consulta del expediente muestra que la jornada pactada ya está correctamente registrada.|Consultar la variación existente|No es necesario reiterar un movimiento que ya refleja el hecho.
Acuerdo sin firma|Solo existe una propuesta de reducción no aceptada ni aplicada.|Aclarar si hay una variación efectiva|La propuesta no demuestra un cambio ya producido.
Pacto sustituido|El pacto de 20 horas fue sustituido antes de aplicarse por otro de 30 sobre 40.|Comunicar jornada del 75 %|Debe atenderse al acuerdo vigente que se aplica efectivamente.
Horas extraordinarias|El contrato sigue a jornada completa y solo hay horas extraordinarias ocasionales.|No alterar jornada contractual por ese solo hecho|La realización de horas extra no transforma por sí sola la jornada pactada.
Distribución horaria|Se mantienen las mismas horas contratadas y solo cambia su distribución semanal.|No confundir horario y porcentaje de jornada|La proporción contractual no cambia solo por redistribuir horas.
Error ya presentado|La variación se envió con porcentaje equivocado y se dispone del acuerdo correcto.|Solicitar rectificación del movimiento|No debe ocultarse el error con una modificación ficticia posterior.
Variación omitida|Un acuerdo ya aplicado no fue comunicado y se descubre después.|Regularizar con efectos reales y revisar el procedimiento|No cabe trasladar el efecto a hoy para encubrir la omisión.
Fechas contradictorias|El correo menciona día 16, pero el acuerdo firmado y aplicado fija día 18.|Usar efectos del día 18 documentado|Debe contrastarse la evidencia y no asumir que el primer mensaje es definitivo.
Jornada de dos empleos|En una empresa cambia de 20 a 10 horas; la otra relación permanece igual.|Modificar solo la relación afectada|La existencia de un NUSS común no extiende el acuerdo a otros empleadores.
Nuevo empresario|Un contrato termina y comienza otro con una persona jurídica distinta; no hay sucesión.|Revisar bajas y altas de las relaciones|No es una simple variación nominal del mismo empleador.
Sucesión acreditada|El cambio de titular responde a transmisión empresarial con continuidad de plantilla.|Revisar el procedimiento de sucesión|No debe equipararse sin más a una variación ordinaria de jornada.
Cambio de cobertura|La empresa quiere cambiar de entidad de cobertura con efectos futuros.|Revisar requisitos y antelación específicos|No todas las variaciones siguen el mismo régimen operativo o plazo.
Actividad distinta|La empresa incorpora una actividad económica diferenciada y pide cambiar solo el nombre comercial.|Revisar actividad y cuentas necesarias|La descripción comercial no sustituye el encuadramiento de las actividades.
Grupo profesional|La documentación acredita nuevas funciones; falta determinar su correspondencia con el grupo de cotización.|Revisar clasificación antes de comunicar un grupo|El estudiante no debe inventar un grupo sin examinar funciones y reglas aplicables.
Convenio cambiado|La empresa acredita cambio del convenio colectivo aplicable, no cambio de titular.|Comunicar la variación empresarial procedente|La identidad del empleador permanece, pero el dato aplicable debe revisarse.
Dos acuerdos consecutivos|Se aplican sucesivamente 20 de 40 horas desde el día 10 y 30 de 40 desde el 18; falta registrar ambos periodos.|Reconstruir la secuencia de variaciones|Una sola cifra final no refleja necesariamente los periodos anteriores omitidos.
Rectificación y nuevo pacto|Se detecta un error histórico del 40 % y existe además un pacto nuevo del 75 %.|Separar rectificación histórica y cambio nuevo|Corregir un error y comunicar una nueva realidad son actuaciones distintas.
Varios cambios personales y laborales|Cambian domicilio personal y jornada, pero empresa y NUSS continúan.|Separar actualización personal y variación laboral|Cada dato debe comunicarse en el ámbito y relación correctos.
Auditoría de continuidad|El borrador propone baja y alta para una transformación contractual con cambio de jornada, sin cese.|Comunicar cambios conservando continuidad|La revisión debe reflejar las modificaciones sin inventar extinción de la relación.
'''
raw['domicilio']='''
Nueva vivienda|La persona se muda y quiere comunicar la nueva dirección habitual a TGSS.|Actualizar domicilio habitual|El dato actualizado debe ser el de residencia comunicado por su titular.
Cambio de móvil|La dirección sigue igual, pero el teléfono móvil personal ha cambiado.|Actualizar teléfono móvil|Actualizar contacto no exige alterar la situación laboral.
Cambio de correo|El correo antiguo ya no se utiliza y el titular comunica uno nuevo.|Actualizar correo electrónico|Debe mantenerse un contacto vigente del interesado.
Portal y escalera|La calle y el número son correctos, pero faltan escalera y puerta en el registro.|Completar domicilio sin cambiar identidad|Un domicilio incompleto puede impedir comunicaciones aunque la calle sea correcta.
Código postal|La dirección es correcta y el titular acredita un código postal distinto del registrado.|Corregir código postal|El código debe ser coherente con el domicilio acreditado.
Cambio de municipio|La persona se traslada a otra localidad de la misma provincia.|Actualizar localidad y dirección|Cambiar municipio no crea un NUSS nuevo.
Cambio de provincia|La persona fija domicilio en otra provincia y mantiene la relación laboral.|Actualizar domicilio conservando NUSS|El identificador personal no depende de residir en una provincia concreta.
Número de vivienda|El borrador incluye el número 12 y el documento del nuevo domicilio dice 21.|Corregir el número de la dirección|Un formato correcto no garantiza que el dato sea el verdadero.
Teléfono de otra persona|El registro contiene el móvil del anterior gestor en vez del personal del titular.|Comunicar el móvil del titular|La información de representación no debe confundirse con el contacto personal.
Domicilio de la empresa|La ficha personal utiliza la dirección del empleador como si fuera la residencia, sin que el titular viva allí.|Sustituir por el domicilio habitual comunicado|Los datos personales y los empresariales deben diferenciarse.
Dos direcciones|Un documento antiguo y la comunicación actual del titular contienen viviendas diferentes.|Usar el domicilio actual acreditado|Debe distinguirse evidencia histórica y actualización vigente.
Correo mal escrito|La dirección comunicada por el titular y la del borrador difieren en una letra.|Corregir conforme al contacto facilitado|No deben enviarse comunicaciones a un correo ajeno por una errata.
Móvil antiguo para SMS|El titular ya no tiene el teléfono registrado y no puede recibir el código de acceso.|Usar otra vía de identificación habilitada|No se puede completar la identificación usando un código enviado a un móvil inaccesible.
Sin identificación electrónica|El titular carece de Cl@ve y certificado y necesita actualizar sus datos.|Utilizar la vía documental habilitada|La ausencia de identificación electrónica no autoriza a entrar con credenciales ajenas.
Representación no acreditada|Un compañero quiere modificar los datos del titular sin poder ni autorización acreditada.|Acreditar representación o actuar el titular|Conocer la dirección de alguien no habilita a modificar su expediente.
Apoderado acreditado|Consta representación suficiente para el trámite y se aportan los datos actuales del titular.|Actuar por la vía de representación|Debe mantenerse diferenciada la identidad de representante y representado.
Consulta sin cambio|El titular confirma que todos los datos personales registrados son correctos.|Consultar sin inventar una variación|No es necesario modificar información que ya es correcta.
Acreditación de domicilio|Los datos TGSS son correctos y solo se necesita un informe sobre ellos.|Obtener informe de datos personales|Consultar o acreditar un dato no equivale a modificarlo.
Cambio de nombre|El documento vigente acredita un cambio legal de nombre; el domicilio no varía.|Solicitar corrección identificativa|Debe modificarse el dato adecuado y conservar la continuidad personal.
Fecha de nacimiento|Un error en la base afecta a la fecha de nacimiento y el DNI permite comprobarla.|Rectificar fecha de nacimiento con soporte|No debe alterarse el número para resolver un error identificativo.
NIE a DNI|El titular conserva NUSS y obtiene DNI tras haber utilizado NIE.|Comunicar cambio de documento conservando NUSS|La modificación documental no crea una persona nueva en Seguridad Social.
Datos de dos titulares|Se reciben dos formularios y el borrador mezcla el móvil de uno con la vivienda del otro.|Separar las actualizaciones por titular|Cada expediente debe mantener consistencia de identidad y datos de contacto.
Número de soporte|En un cambio de NIE a DNI falta el dato de soporte del NIE que solicita el servicio.|Completar el dato requerido del documento|El flujo oficial de cambio documental incluye esa comprobación.
Documento ilegible|El documento aportado en la vía documental no permite leer la identidad.|Aportar una copia legible|No debe validarse una identidad que no puede comprobarse.
Solicitud de tercero sospechosa|Una persona pide cambiar el móvil del titular para recibir ella los códigos, sin representación.|No modificar sin identidad y legitimación suficientes|Modificar el contacto de acceso exige confirmar quién está legitimado.
Borrador no presentado|El formulario se rellenó, pero no hay justificante ni confirmación de modificación.|Comprobar el estado antes de dar por actualizado|Un borrador no acredita que el registro haya cambiado.
Error tras presentar|Se presentó una dirección con puerta incorrecta y el titular aporta el dato correcto.|Rectificar la dirección ya comunicada|Debe corregirse el error y comprobar después el resultado registrado.
Datos correctos y NUSS olvidado|El domicilio no cambia; el titular solo desconoce su número.|Consultar o acreditar NUSS|No debe utilizarse una actualización de domicilio para solicitar otro número.
Cambio empresarial confundido|La sociedad se traslada, pero la persona mantiene su vivienda habitual.|Tramitar el cambio empresarial separado|El traslado de la empresa no modifica automáticamente el domicilio personal.
Variación laboral confundida|La persona aumenta jornada y mantiene sin cambios sus datos personales.|Comunicar la variación laboral por su vía|Actualizar contacto no sustituye la modificación de las condiciones laborales.
Dirección y documento nuevos|Se acreditan simultáneamente nueva vivienda y cambio de NIE por DNI.|Coordinar actualización documental y domicilio|Debe conservarse una única identidad y actualizar los dos datos correspondientes.
Tres contactos contradictorios|Un formulario antiguo, un correo del gestor y la declaración actual del titular muestran contactos distintos.|Verificar los contactos actuales del titular|No debe prevalecer automáticamente el dato del gestor sobre el del interesado.
Representación y móvil de acceso|Una gestora acreditada quiere sustituir el móvil personal por el suyo solo para facilitar futuros accesos.|Mantener diferenciados contacto personal y representación|La comodidad del representante no convierte su móvil en el dato personal del titular.
Revisión completa de ficha|El borrador combina NUSS ajeno, dirección antigua y correo de la gestoría; el titular aporta documentación actual.|Reconstruir la ficha del titular con evidencia vigente|La corrección debe integrar identidad, domicilio y contacto sin mezclar personas.
'''
for k,v in raw.items():
 rows=[line.split('|') for line in v.strip().splitlines()]
 assert len(rows)==34,(k,len(rows))
 assert all(len(r)==4 for r in rows)
raw={k:[line.split('|') for line in v.strip().splitlines()] for k,v in raw.items()}
(ROOT/'bank-topics.json').write_text(json.dumps(raw,ensure_ascii=False,indent=2))
print('204 problemas nuevos redactados, 34 por actividad.')
