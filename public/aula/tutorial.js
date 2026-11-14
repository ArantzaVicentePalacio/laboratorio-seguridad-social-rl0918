const learnerTutorial = {
  title: "Tutorial del alumnado y de las personas practicantes",
  subtitle:
    "Acceder practicar y entregar actividades en Laboratorio de Seguridad Social",
  pages: [
    {
      title: "Acceso y práctica libre",
      sections: [
        {
          title: "1 Elige cómo quieres practicar",
          paragraphs: [
            "Sin cuenta puedes resolver los 385 supuestos disponibles —210 de TGSS y 35 en cada uno de los módulos Delt@, CEPROSS, RED / SILTRA, SLD / Cotización y Mutua— y guardar el progreso en ese navegador. Con cuenta activa puedes continuar desde ordenador, móvil o tableta. Si perteneces a un grupo docente, su actividad se conserva por separado de tu práctica personal.",
            "Elige Práctica local, Cuenta personal o Grupo docente en el recuadro verde de la Consola de gestión. En Grupo docente puedes solicitar acceso con tu código o entrar en un grupo aceptado. Durante un expediente, comprueba la barra superior: PRÁCTICA LOCAL guarda solo en este navegador; CUENTA PERSONAL conserva tu práctica privada entre dispositivos; GRUPO DOCENTE muestra el nombre del grupo y registra allí los nuevos intentos para su seguimiento. Pulsa Cambiar modalidad para volver a la consola. Cada modalidad conserva su propio historial. Las ENTREGAS DOCENTES identifican su propio grupo y destino, independientemente del selector de práctica libre.",
          ],
        },
        {
          title: "2 Activa tu cuenta si quieres sincronizar",
          steps: [
            "Abre Mi cuenta y grupos y pulsa Entrar con ChatGPT. Utiliza siempre la misma cuenta en todos tus dispositivos.",
            "Comprueba el correo de acceso y tu nombre mostrado. Pulsa Activar mi espacio personal.",
            "Para continuar en otro dispositivo, abre la misma dirección e inicia sesión con esa cuenta. No necesitas instalar ninguna aplicación.",
          ],
        },
        {
          title: "3 Incorpórate a tu grupo docente",
          steps: [
            "En Mi cuenta y grupos introduce el código facilitado por tu docente y pulsa Solicitar incorporación.",
            "Espera a su aceptación. Conocer el código no equivale a estar admitido.",
            "Después de la aceptación, recarga la página o pulsa Actualizar desde el servidor en Mi cuenta. Para registrar práctica formativa del grupo, entra en Grupo docente desde la consola y elige su nombre. La práctica personal anterior no se comparte.",
          ],
        },
        {
          title: "4 Resuelve una práctica libre",
          steps: [
            "Desde el Consola de gestión entra en TGSS, Delt@, CEPROSS, RED / SILTRA o SLD / Cotización. TGSS contiene seis actividades de 35 supuestos; los otros cuatro laboratorios añaden un itinerario de 35 casos cada uno. Todos están ordenados de menor a mayor dificultad.",
            "Usa los filtros de dificultad, estado o búsqueda. Lee los hechos y documentos ficticios del expediente.",
            "Completa la ficha y pulsa Validar y revisar. Corrige los campos o decisiones que señale el aviso.",
            "Consulta Ver orientación si necesitas la norma, el artículo aplicable y la jurisprudencia incorporada. Revisa la ficha, confirma y pulsa Registrar práctica.",
          ],
        },
        {
          title: "5 Consulta tu progreso",
          paragraphs: [
            "En Mi progreso puedes revisar resultados, incidencias, respuestas y comentarios docentes del espacio seleccionado. Puedes repetir prácticas y exportar el historial. El historial anterior de este navegador puede importarse una vez a tu cuenta desde Mi cuenta, seleccionando Práctica personal; figurará como importado sin verificación del servidor.",
          ],
        },
      ],
    },
    {
      title: "Actividades evaluables y ayuda",
      sections: [
        {
          title: "6 Abre una actividad evaluable",
          steps: [
            "Entra en Entregas evaluables. Solo aparecerán actividades publicadas para grupos en los que estés aceptado.",
            "Lee las instrucciones, el plazo mostrado en hora de Madrid, las entregas permitidas y si se admite orientación o entrega tardía.",
            "Consulta la rúbrica antes de resolver: explica qué valorará tu docente y cuántos puntos tiene cada criterio.",
          ],
        },
        {
          title: "7 Prepara y entrega tus respuestas",
          steps: [
            "Completa cada supuesto y su justificación jurídica. El borrador se sincroniza; también puedes pulsar Guardar borrador.",
            "Si la actividad permite orientación, consúltala mediante su botón. Estas consultas quedan registradas dentro de la actividad.",
            "Revisa todas las respuestas y marca la confirmación final. Pulsa Entregar actividad. No es necesario acertar todos los campos: los errores o apartados pendientes quedan conservados para su valoración.",
            "Comprueba el mensaje de entrega registrada y su justificante. Descarga el justificante y las respuestas si deseas una copia. Guardar un borrador no equivale a entregar.",
          ],
        },
        {
          title: "8 Revisa tu entrega y tu calificación",
          paragraphs: [
            "Una entrega enviada no se puede editar. Si quedan entregas permitidas y el plazo sigue abierto, puedes preparar otra; ambas se conservan. La docente decide expresamente qué entrega valora.",
            "La nota, los puntos de la rúbrica y el comentario solo se muestran cuando tu docente publica los resultados. No se publican a otros estudiantes. La consulta posterior de tu práctica personal no cambia la entrega enviada.",
          ],
        },
        {
          title: "9 Si surge un problema",
          steps: [
            "Sin conexión o con guardado pendiente, conserva esta pestaña y espera a que se confirme la sincronización antes de entregar o cambiar de dispositivo.",
            "Si aparece un conflicto entre dispositivos, no supongas que el último dato ha sustituido al anterior. En práctica libre puedes cargar la versión del servidor; se descarga antes una copia local. En una actividad evaluable recarga y usa Recuperar copia local solo si deseas restaurar esa copia como nuevo borrador.",
            "Si no aparece tu grupo o actividad, comprueba la cuenta, la aceptación por tu docente y la publicación. Si el grupo, la actividad o el plazo están cerrados, consulta a tu docente.",
          ],
        },
        {
          title: "10 Usa solo datos ficticios",
          paragraphs: [
            "No introduzcas tu DNI, NUSS, datos de empresas reales ni documentación personal en los supuestos. Las prácticas no se comunican a la TGSS, a Delt@ ni a otra Administración. La aplicación registra ayudas consultadas en el sitio, pero no puede conocer las ayudas externas. Los datos y accesos se explican en Datos y privacidad.",
          ],
        },
      ],
    },
  ],
};
function tutorialView() {
  const sections = learnerTutorial.pages.flatMap((p) => p.sections);
  return `<section class="page-intro"><span class="eyebrow">AYUDA PARA ESTUDIANTES Y PRACTICANTES</span><h1>Tutorial del aula</h1><p>Aprende a entrar, practicar, guardar el progreso y entregar actividades. Puedes volver a esta ayuda en cualquier momento desde el menú.</p><a class="btn secondary" href="tutorial-estudiantes.pdf" download>Descargar tutorial en PDF</a></section><nav class="tutorial-nav" aria-label="Apartados del tutorial">${sections.map((s, i) => `<button type="button" class="secondary tutorial-jump" data-target="tutorial-section-${i}">${esc(s.title)}</button>`).join("")}</nav><div class="tutorial-steps">${sections.map((s, i) => `<section class="panel" id="tutorial-section-${i}" style="margin:20px 0"><h2>${esc(s.title)}</h2>${(s.paragraphs || []).map((t) => `<p>${esc(t)}</p>`).join("")}${s.steps ? `<ol>${s.steps.map((t) => `<li style="margin:10px 0">${esc(t)}</li>`).join("")}</ol>` : ""}</section>`).join("")}</div>`;
}
function bindTutorial() {
  for (const b of document.querySelectorAll(".tutorial-jump"))
    b.onclick = () =>
      document
        .getElementById(b.dataset.target)
        .scrollIntoView({ behavior: "smooth", block: "start" });
}
