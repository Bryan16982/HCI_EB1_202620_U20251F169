/**
 * CONECTA EMPLEO — MÓDULO SALUD (HCI & WCAG 2.2)
 * Controlador de:
 * 1. Navegación accesible por pestañas (Usabilidad: Consistencia y estándares)
 * 2. Lector de texto por voz con volumen regulable (Diseño Inclusivo: Piensa en la situación del usuario)
 * 3. Filtrado inteligente de clínicas y doctores (Funcionalidad Clave 1)
 * 4. Tabla comparativa generada por IA con control total del usuario (Human-AI Interaction + Autonomía y Simplicidad)
 * 5. Glosario técnico interactivo (Funcionalidad Clave 3)
 */

document.addEventListener("DOMContentLoaded", () => {
  // Base de datos de doctores fiel al wireframe (Arroyo, Salvador y Gimenez, Miguel + especialistas)
  const DOCTORES_DATA = [
    {
      id: "doc-arroyo",
      nombre: "Arroyo, Salvador",
      especialidad: "Medicina General y Preventiva",
      servicios: ["Serv. Médico", "Actividad preventiva"],
      clinicas: ["San Miguel", "Hospital Lima"],
      recomendacionPorcentaje: 98,
      totalOpiniones: 146,
      esperaMinutos: 10,
      recomendadoIA: true
    },
    {
      id: "doc-gimenez",
      nombre: "Gimenez, Miguel",
      especialidad: "Consulta Especializada Integral",
      servicios: ["Consulta especializada", "Serv. Médico"],
      clinicas: ["San Pablo", "Hospital Lima", "San Miguel"],
      recomendacionPorcentaje: 95,
      totalOpiniones: 128,
      esperaMinutos: 15,
      recomendadoIA: false
    },
    {
      id: "doc-mendoza",
      nombre: "Mendoza, Elena",
      especialidad: "Medicina Preventiva y Diagnóstico",
      servicios: ["Actividad preventiva", "Consulta especializada"],
      clinicas: ["San Miguel", "San Pablo"],
      recomendacionPorcentaje: 93,
      totalOpiniones: 94,
      esperaMinutos: 8,
      recomendadoIA: false
    }
  ];

  // Estado de la aplicación
  let modoDecisionUsuario = "manual"; // "ia" | "manual"

  // Referencias al DOM
  const mensajeEstado = document.getElementById("mensaje-estado");
  const tabs = document.querySelectorAll('[role="tab"]');
  const panels = document.querySelectorAll('[role="tabpanel"]');

  const formReserva = document.getElementById("form-reserva-cita");
  const inputDireccion = document.getElementById("direccion-paciente");
  const btnAutocompletarDir = document.getElementById("btn-autocompletar-dir");
  const inputDiaCita = document.getElementById("dia-cita");
  const contenedorDoctores = document.getElementById("contenedor-doctores");
  const resumenFiltroDoctores = document.getElementById("resumen-filtro-doctores");

  const tbodyTablaIA = document.getElementById("tbody-tabla-ia");
  const selectCriterioIA = document.getElementById("criterio-ia");
  const btnAceptarIA = document.getElementById("btn-aceptar-ia");
  const btnDecidirManual = document.getElementById("btn-decidir-manual");
  const estadoDecisionBadge = document.getElementById("estado-decision-usuario");

  const barraProgresoContenedor = document.getElementById("barra-progreso-contenedor");
  const barraProgresoFill = document.getElementById("barra-progreso-fill");
  const textoProgreso = document.getElementById("texto-progreso");
  const comprobanteCita = document.getElementById("comprobante-cita");
  const detalleComprobante = document.getElementById("detalle-comprobante");

  // Controles del lector de voz
  const btnToggleLector = document.getElementById("btn-toggle-lector");
  const panelLectorVoz = document.getElementById("panel-lector-voz");
  const sliderVolumen = document.getElementById("volumen-lector");
  const valorVolumen = document.getElementById("valor-volumen");
  const btnLeerTodo = document.getElementById("btn-leer-todo");
  const btnLeerIA = document.getElementById("btn-leer-ia");
  const btnDetenerLector = document.getElementById("btn-detener-lector");

  // Función auxiliar para anunciar mensajes accesibles en role="status"
  function anunciarEstado(texto) {
    mensajeEstado.textContent = texto;
  }

  // Inicializar fecha por defecto (mañana) para facilitar la reserva sin errores
  function inicializarFecha() {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    const yyyy = manana.getFullYear();
    const mm = String(manana.getMonth() + 1).padStart(2, "0");
    const dd = String(manana.getDate()).padStart(2, "0");
    const fechaISO = `${yyyy}-${mm}-${dd}`;
    inputDiaCita.min = fechaISO;
    inputDiaCita.value = fechaISO;
  }

  /* ========================================================================
     1. NAVEGACIÓN POR PESTAÑAS EN <nav> (WCAG 2.2 + Teclado con Flechas)
     ======================================================================== */
  function activarPestana(tabSeleccionada) {
    tabs.forEach((tab) => {
      const esActiva = tab === tabSeleccionada;
      tab.setAttribute("aria-selected", String(esActiva));
      tab.tabIndex = esActiva ? 0 : -1;
      tab.classList.toggle("active", esActiva);
    });

    panels.forEach((panel) => {
      const corresponde = panel.id === tabSeleccionada.getAttribute("aria-controls");
      panel.hidden = !corresponde;
      panel.classList.toggle("active", corresponde);
    });

    anunciarEstado(`Vista cambiada a: ${tabSeleccionada.textContent.trim()}.`);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activarPestana(tab));

    tab.addEventListener("keydown", (e) => {
      let nuevoIndice = null;
      if (e.key === "ArrowRight") nuevoIndice = (index + 1) % tabs.length;
      if (e.key === "ArrowLeft") nuevoIndice = (index - 1 + tabs.length) % tabs.length;
      if (nuevoIndice !== null) {
        e.preventDefault();
        tabs[nuevoIndice].focus();
        activarPestana(tabs[nuevoIndice]);
      }
    });
  });

  /* ========================================================================
     2. LECTOR DE TEXTO CON VOLUMEN AJUSTABLE (Diseño Inclusivo)
     ======================================================================== */
  btnToggleLector.addEventListener("click", () => {
    const estaOculto = panelLectorVoz.hidden;
    panelLectorVoz.hidden = !estaOculto;
    btnToggleLector.setAttribute("aria-expanded", String(estaOculto));
    anunciarEstado(estaOculto ? "Panel de lector de texto abierto." : "Panel de lector de texto contraído.");
  });

  sliderVolumen.addEventListener("input", () => {
    const porcentaje = Math.round(parseFloat(sliderVolumen.value) * 100);
    valorVolumen.textContent = `${porcentaje}%`;
    anunciarEstado(`Volumen del lector ajustado al ${porcentaje} por ciento.`);
  });

  function hablarTexto(texto) {
    if (!("speechSynthesis" in window)) {
      anunciarEstado(`Lectura en pantalla: ${texto}`);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = "es-ES";
    utterance.volume = parseFloat(sliderVolumen.value);
    utterance.rate = 1;

    utterance.onstart = () => {
      anunciarEstado(`Leyendo en voz alta (volumen ${Math.round(utterance.volume * 100)}%)...`);
    };
    utterance.onend = () => {
      anunciarEstado("Lectura de voz finalizada.");
    };

    window.speechSynthesis.speak(utterance);
  }

  btnLeerTodo.addEventListener("click", () => {
    const servicio = obtenerValorRadio("servicio");
    const clinica = obtenerValorRadio("clinica");
    const doctor = obtenerValorRadio("doctor") || "ningún doctor seleccionado aún";
    const resumen = `Hola Víctor, bienvenido a la reserva de citas de Salud. ` +
      `Servicio elegido: ${servicio}. Clínica disponible: ${clinica}. ` +
      `Día de cita: ${inputDiaCita.value}. Doctor seleccionado: ${doctor}. ` +
      `Puedes revisar la tabla comparativa generada por inteligencia artificial o decidir por ti mismo.`;
    hablarTexto(resumen);
  });

  btnLeerIA.addEventListener("click", () => {
    const doctoresFiltrados = filtrarDoctores();
    const mejor = doctoresFiltrados[0];
    if (!mejor) return;
    const textoIA = `Tabla comparativa generada por Inteligencia Artificial. ` +
      `La principal recomendación es ${mejor.nombre}, con ${mejor.recomendacionPorcentaje} por ciento de recomendaciones ` +
      `y un tiempo estimado de espera de ${mejor.esperaMinutos} minutos. Puedes aceptar esta recomendación o elegir libremente.`;
    hablarTexto(textoIA);
  });

  btnDetenerLector.addEventListener("click", () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    anunciarEstado("Lectura de voz detenida.");
  });

  /* ========================================================================
     3. FILTRADO INTELIGENTE Y TABLA COMPARATIVA DE IA (Autonomía y Simplicidad)
     ======================================================================== */
  function obtenerValorRadio(nombreGrupo) {
    const seleccionado = document.querySelector(`input[name="${nombreGrupo}"]:checked`);
    return seleccionado ? seleccionado.value : "";
  }

  function filtrarDoctores() {
    const servicioActual = obtenerValorRadio("servicio");
    const clinicaActual = obtenerValorRadio("clinica");
    const criterio = selectCriterioIA.value;

    // Prioriza doctores que coinciden con servicio y clínica, manteniendo siempre opciones útiles
    let coincidencias = DOCTORES_DATA.filter(
      (doc) => doc.servicios.includes(servicioActual) && doc.clinicas.includes(clinicaActual)
    );

    if (coincidencias.length === 0) {
      coincidencias = DOCTORES_DATA.filter((doc) => doc.servicios.includes(servicioActual));
    }

    // Ordenar según criterio seleccionado por el usuario en la tabla IA
    coincidencias.sort((a, b) => {
      if (criterio === "espera") {
        return a.esperaMinutos - b.esperaMinutos;
      }
      return b.recomendacionPorcentaje - a.recomendacionPorcentaje;
    });

    return coincidencias;
  }

  function renderizarDoctoresYTablaIA() {
    const doctores = filtrarDoctores();
    const doctorPrevio = obtenerValorRadio("doctor");

    // 1. Actualizar radio buttons de "Doctores disponibles"
    contenedorDoctores.innerHTML = "";
    doctores.forEach((doc, idx) => {
      const checkedAttr =
        doc.nombre === doctorPrevio || (!doctores.some((d) => d.nombre === doctorPrevio) && idx === 0)
          ? "checked"
          : "";

      const label = document.createElement("label");
      label.setAttribute("for", doc.id);
      label.className = "radio-card doctor-radio-card";
      label.innerHTML = `
        <input type="radio" id="${doc.id}" name="doctor" value="${doc.nombre}" ${checkedAttr}>
        <span>
          <strong>${doc.nombre}</strong>
          <small class="doc-meta">${doc.especialidad} • ${doc.clinicas.join(", ")}</small>
        </span>
      `;
      contenedorDoctores.appendChild(label);
    });

    // Reasignar eventos a los nuevos radio buttons de doctor (Autonomía: elegir por sí solo)
    contenedorDoctores.querySelectorAll('input[name="doctor"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        modoDecisionUsuario = "manual";
        estadoDecisionBadge.textContent = "Modo: Decisión propia del paciente";
        actualizarProgreso();
        anunciarEstado(`Has elegido manualmente a ${radio.value}.`);
      });
    });

    resumenFiltroDoctores.textContent =
      `Mostrando ${doctores.length} doctor(es) compatibles con ${obtenerValorRadio("servicio")} en ${obtenerValorRadio("clinica")}:`;

    // 2. Actualizar "Tabla comparativa (Generado por IA)"
    tbodyTablaIA.innerHTML = "";
    doctores.forEach((doc, index) => {
      const esTopIA = index === 0;
      const tr = document.createElement("tr");
      if (esTopIA) tr.className = "row-recommended";

      tr.innerHTML = `
        <td><strong>${doc.nombre}</strong></td>
        <td>${doc.clinicas.join(" / ")}<br><small>${doc.servicios.join(", ")}</small></td>
        <td><strong>${doc.recomendacionPorcentaje}%</strong> (${doc.totalOpiniones} opiniones)</td>
        <td>${doc.esperaMinutos} min</td>
        <td>
          ${
            esTopIA
              ? '<span class="badge-acento">★ Mejor recomendación IA</span>'
              : "Opción compatible"
          }
        </td>
        <td>
          <button type="button" class="btn-outline-small btn-elegir-fila" data-doctor="${doc.nombre}">
            Elegir
          </button>
        </td>
      `;
      tbodyTablaIA.appendChild(tr);
    });

    // Permitir elegir directamente desde cualquier fila de la tabla (Simplicidad)
    tbodyTablaIA.querySelectorAll(".btn-elegir-fila").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nombreDoc = btn.getAttribute("data-doctor");
        seleccionarDoctorPorNombre(nombreDoc, "manual");
      });
    });

    actualizarProgreso();
  }

  function seleccionarDoctorPorNombre(nombreDoc, origen) {
    const radios = document.querySelectorAll('input[name="doctor"]');
    radios.forEach((r) => {
      if (r.value === nombreDoc) {
        r.checked = true;
      }
    });

    modoDecisionUsuario = origen;
    if (origen === "ia") {
      estadoDecisionBadge.textContent = "Modo: Recomendación IA aceptada";
      anunciarEstado(`Recomendación de IA aceptada: ${nombreDoc} seleccionado.`);
    } else {
      estadoDecisionBadge.textContent = "Modo: Decisión propia del paciente";
      anunciarEstado(`Has decidido por ti mismo atenderte con ${nombreDoc}.`);
    }
    actualizarProgreso();
  }

  // Botón: Aceptar recomendación de IA (Simplicidad + Human-AI Interaction)
  btnAceptarIA.addEventListener("click", () => {
    const doctores = filtrarDoctores();
    if (doctores.length > 0) {
      seleccionarDoctorPorNombre(doctores[0].nombre, "ia");
    }
  });

  // Botón: Decidir por mí mismo (Autonomía + Control del usuario)
  btnDecidirManual.addEventListener("click", () => {
    modoDecisionUsuario = "manual";
    estadoDecisionBadge.textContent = "Modo: Decisión propia del paciente";
    const primerRadioDoctor = document.querySelector('input[name="doctor"]');
    if (primerRadioDoctor) {
      primerRadioDoctor.focus();
    }
    anunciarEstado("Control manual activado. Elige libremente el doctor de tu preferencia.");
  });

  selectCriterioIA.addEventListener("change", () => {
    renderizarDoctoresYTablaIA();
    anunciarEstado("Tabla comparativa de IA actualizada según tu criterio.");
  });

  // Autocompletar dirección para reducir esfuerzo cognitivo/motriz
  btnAutocompletarDir.addEventListener("click", () => {
    inputDireccion.value = "Av. La Marina 2150, San Miguel";
    actualizarProgreso();
    anunciarEstado("Dirección completada: Av. La Marina 2150, San Miguel.");
  });

  /* ========================================================================
     4. BARRA DE PROGRESO (10% Verde) Y GLOSARIO TÉCNICO INTERACTIVO
     ======================================================================== */
  function actualizarProgreso() {
    let puntos = 0;
    if (inputDireccion.value.trim().length > 3) puntos += 20;
    if (obtenerValorRadio("servicio")) puntos += 20;
    if (obtenerValorRadio("clinica")) puntos += 20;
    if (inputDiaCita.value) puntos += 20;
    if (obtenerValorRadio("doctor")) puntos += 20;

    barraProgresoContenedor.setAttribute("aria-valuenow", String(puntos));
    barraProgresoFill.style.width = `${puntos}%`;
    textoProgreso.innerHTML = `Progreso de tu reserva: <strong>${puntos}% completado</strong>`;
  }

  // Interacción con el Glosario Técnico al hacer clic en abreviaturas
  document.querySelectorAll("abbr[data-glosario]").forEach((abbr) => {
    abbr.addEventListener("click", () => {
      const clave = abbr.getAttribute("data-glosario");
      document.querySelectorAll(".glossary-item").forEach((item) => {
        const coincide = item.getAttribute("data-term") === clave;
        item.classList.toggle("highlighted", coincide);
      });
      anunciarEstado(`Definición resaltada en el Glosario Técnico: ${abbr.title}.`);
    });
  });

  // Escuchar cambios en dirección, servicio, clínica y fecha
  inputDireccion.addEventListener("input", actualizarProgreso);
  inputDiaCita.addEventListener("change", actualizarProgreso);

  document.querySelectorAll('input[name="servicio"], input[name="clinica"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      renderizarDoctoresYTablaIA();
      anunciarEstado(
        `Filtro actualizado: ${obtenerValorRadio("servicio")} en clínica ${obtenerValorRadio("clinica")}.`
      );
    });
  });

  // Confirmación accesible de la cita
  formReserva.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!inputDireccion.value.trim()) {
      inputDireccion.focus();
      anunciarEstado("Por favor, ingresa tu dirección antes de confirmar la cita.");
      return;
    }

    const resumenFinal =
      `Víctor, tu cita para ${obtenerValorRadio("servicio")} con el Dr. ${obtenerValorRadio("doctor")} ` +
      `en la sede ${obtenerValorRadio("clinica")} el día ${inputDiaCita.value} ha sido registrada ` +
      `(Dirección: ${inputDireccion.value.trim()} • ${
        modoDecisionUsuario === "ia" ? "Con recomendación de IA" : "Decisión propia del paciente"
      }).`;

    detalleComprobante.textContent = resumenFinal;
    comprobanteCita.hidden = false;
    comprobanteCita.scrollIntoView({ behavior: "smooth", block: "nearest" });
    anunciarEstado("Cita confirmada exitosamente. Revisa el comprobante debajo del formulario.");
  });

  formReserva.addEventListener("reset", () => {
    setTimeout(() => {
      inicializarFecha();
      comprobanteCita.hidden = true;
      modoDecisionUsuario = "manual";
      estadoDecisionBadge.textContent = "Modo: Selección manual libre";
      renderizarDoctoresYTablaIA();
      anunciarEstado("Formulario restablecido.");
    }, 0);
  });

  // Inicialización
  inicializarFecha();
  renderizarDoctoresYTablaIA();
});
