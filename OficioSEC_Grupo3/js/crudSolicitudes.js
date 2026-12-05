document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "oficiosec_solicitudes_samuel";

  const form = document.getElementById("form-solicitud");
  const panelFormulario = document.getElementById("panel-formulario");
  const btnToggleForm = document.getElementById("btn-toggle-form");
  const btnCancelar = document.getElementById("btn-cancelar");
  const tituloForm = document.getElementById("titulo-form");
  const inputBuscar = document.getElementById("buscar");
  const tablaBody = document.getElementById("tabla-solicitudes-body");

  const campoId = document.getElementById("solicitud-id");
  const campoCliente = document.getElementById("cliente");
  const campoCorreo = document.getElementById("correo");
  const campoOficio = document.getElementById("oficio");
  const radiosPrioridad = document.querySelectorAll('input[name="prioridad"]');
  const campoFechaCita = document.getElementById("fecha-cita");
  const campoPresupuesto = document.getElementById("presupuesto");
  const campoConfirmado = document.getElementById("confirmado");

  let solicitudes = obtenerSolicitudes();

  function obtenerSolicitudes() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function guardarEnStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudes));
  }

  function mostrarFormulario(modoEdicion = false) {
    panelFormulario.classList.remove("oculto");
    tituloForm.textContent = modoEdicion ? "Editar Solicitud" : "Registrar Nueva Solicitud";
  }

  function ocultarFormulario() {
    panelFormulario.classList.add("oculto");
    limpiarFormulario();
  }

  function limpiarErrores() {
    const errores = form.querySelectorAll("small.error");
    errores.forEach((err) => {
      err.textContent = "";
    });
    const camposConError = form.querySelectorAll(".input-error");
    camposConError.forEach((el) => {
      el.classList.remove("input-error");
    });
  }

  function setError(elemento, idError, mensaje) {
    const errorEl = document.getElementById(idError);
    if (errorEl) {
      errorEl.textContent = mensaje;
    }
    if (elemento) {
      elemento.classList.add("input-error");
    }
  }

  function clearError(elemento, idError) {
    const errorEl = document.getElementById(idError);
    if (errorEl) {
      errorEl.textContent = "";
    }
    if (elemento) {
      elemento.classList.remove("input-error");
    }
  }

  function obtenerPrioridadSeleccionada() {
    for (const radio of radiosPrioridad) {
      if (radio.checked) return radio.value;
    }
    return "";
  }

  function validarCliente() {
    const valor = campoCliente.value.trim();
    if (valor.length < 3) {
      setError(campoCliente, "error-cliente", "Ingrese el nombre completo (mínimo 3 caracteres).");
      return false;
    }
    clearError(campoCliente, "error-cliente");
    return true;
  }

  function validarCorreo() {
    const valor = campoCorreo.value.trim();
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!valor) {
      setError(campoCorreo, "error-correo", "El correo electrónico es obligatorio.");
      return false;
    }
    if (!regexCorreo.test(valor)) {
      setError(campoCorreo, "error-correo", "Ingrese un correo electrónico válido.");
      return false;
    }
    clearError(campoCorreo, "error-correo");
    return true;
  }

  function validarOficio() {
    if (!campoOficio.value) {
      setError(campoOficio, "error-oficio", "Seleccione un tipo de oficio.");
      return false;
    }
    clearError(campoOficio, "error-oficio");
    return true;
  }

  function validarPrioridad() {
    if (!obtenerPrioridadSeleccionada()) {
      setError(null, "error-prioridad", "Seleccione Urgente o Programada.");
      return false;
    }
    clearError(null, "error-prioridad");
    return true;
  }

  function obtenerFechaHoyLocal() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
  }   

  function validarFechaCita() {
  const valor = campoFechaCita.value;
  if (!valor) {
    setError(campoFechaCita, "error-fecha-cita", "Seleccione una fecha para la cita.");
    return false;
  }
  const hoy = obtenerFechaHoyLocal();
  if (valor < hoy) {
    setError(campoFechaCita, "error-fecha-cita", "La fecha de cita no puede ser anterior a la fecha actual.");
    return false;
  }
  clearError(campoFechaCita, "error-fecha-cita");
  return true;
  }

  function validarPresupuesto() {
    const valor = parseFloat(campoPresupuesto.value);
    if (campoPresupuesto.value.trim() === "" || Number.isNaN(valor) || valor <= 0) {
      setError(campoPresupuesto, "error-presupuesto", "Ingrese un presupuesto mayor a 0 USD.");
      return false;
    }
    clearError(campoPresupuesto, "error-presupuesto");
    return true;
  }

  function validarConfirmado() {
    if (!campoConfirmado.checked) {
      setError(null, "error-confirmado", "Debe confirmar la disponibilidad para la cita.");
      return false;
    }
    clearError(null, "error-confirmado");
    return true;
  }

  function validarTodo() {
    const v1 = validarCliente();
    const v2 = validarCorreo();
    const v3 = validarOficio();
    const v4 = validarPrioridad();
    const v5 = validarFechaCita();
    const v6 = validarPresupuesto();
    const v7 = validarConfirmado();
    return v1 && v2 && v3 && v4 && v5 && v6 && v7;
  }

  function limpiarFormulario() {
    campoId.value = "";
    campoCliente.value = "";
    campoCorreo.value = "";
    campoOficio.value = "";
    radiosPrioridad.forEach((r) => {
      r.checked = false;
    });
    campoFechaCita.value = "";
    campoPresupuesto.value = "";
    campoConfirmado.checked = false;
    limpiarErrores();
  }

  function escaparTexto(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  function renderizarTabla(filtro = "") {
    const termino = filtro.trim().toLowerCase();
    const filtrados = solicitudes.filter((item) => {
      if (!termino) return true;
      return (
        item.cliente.toLowerCase().includes(termino) ||
        item.correo.toLowerCase().includes(termino) ||
        item.oficio.toLowerCase().includes(termino) ||
        item.prioridad.toLowerCase().includes(termino) ||
        item.fechaCita.toLowerCase().includes(termino)
      );
    });

    tablaBody.innerHTML = "";

    if (filtrados.length === 0) {
      tablaBody.innerHTML = `
        <tr>
          <td colspan="8">No hay solicitudes registradas que coincidan con la búsqueda.</td>
        </tr>
      `;
      return;
    }

    filtrados.forEach((item) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${escaparTexto(item.cliente)}</td>
        <td>${escaparTexto(item.correo)}</td>
        <td>${escaparTexto(item.oficio)}</td>
        <td>${escaparTexto(item.prioridad)}</td>
        <td>${escaparTexto(item.fechaCita)}</td>
        <td>$${Number(item.presupuesto).toFixed(2)}</td>
        <td>${item.confirmado ? "Sí" : "No"}</td>
        <td>
          <button type="button" class="btn-accion editar" data-id="${item.id}">Editar</button>
          <button type="button" class="btn-accion eliminar" data-id="${item.id}">Eliminar</button>
        </td>
      `;
      tablaBody.appendChild(fila);
    });
  }

  function cargarSolicitudEnFormulario(id) {
    const encontrada = solicitudes.find((s) => s.id === id);
    if (!encontrada) return;

    limpiarErrores();
    campoId.value = encontrada.id;
    campoCliente.value = encontrada.cliente;
    campoCorreo.value = encontrada.correo;
    campoOficio.value = encontrada.oficio;
    radiosPrioridad.forEach((r) => {
      r.checked = r.value === encontrada.prioridad;
    });
    campoFechaCita.value = encontrada.fechaCita;
    campoPresupuesto.value = encontrada.presupuesto;
    campoConfirmado.checked = Boolean(encontrada.confirmado);

    mostrarFormulario(true);
    campoCliente.focus();
  }

  function eliminarSolicitud(id) {
    solicitudes = solicitudes.filter((s) => s.id !== id);
    guardarEnStorage();
    renderizarTabla(inputBuscar.value);
  }

  btnToggleForm.addEventListener("click", () => {
    const estaOculto = panelFormulario.classList.contains("oculto");
    if (estaOculto) {
      limpiarFormulario();
      mostrarFormulario(false);
    } else {
      ocultarFormulario();
    }
  });

  btnCancelar.addEventListener("click", () => {
    ocultarFormulario();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validarTodo()) return;

    const datos = {
      id: campoId.value || String(Date.now()),
      cliente: campoCliente.value.trim(),
      correo: campoCorreo.value.trim(),
      oficio: campoOficio.value,
      prioridad: obtenerPrioridadSeleccionada(),
      fechaCita: campoFechaCita.value,
      presupuesto: parseFloat(campoPresupuesto.value),
      confirmado: campoConfirmado.checked
    };

    if (campoId.value) {
      solicitudes = solicitudes.map((item) => (item.id === campoId.value ? datos : item));
    } else {
      solicitudes.push(datos);
    }

    guardarEnStorage();
    renderizarTabla(inputBuscar.value);
    ocultarFormulario();
  });

  campoCliente.addEventListener("input", validarCliente);
  campoCorreo.addEventListener("input", validarCorreo);
  campoOficio.addEventListener("change", validarOficio);
  radiosPrioridad.forEach((r) => r.addEventListener("change", validarPrioridad));
  campoFechaCita.addEventListener("change", validarFechaCita);
  campoPresupuesto.addEventListener("input", validarPresupuesto);
  campoConfirmado.addEventListener("change", validarConfirmado);

  inputBuscar.addEventListener("input", () => {
    renderizarTabla(inputBuscar.value);
  });

  tablaBody.addEventListener("click", (event) => {
    const boton = event.target.closest("button");
    if (!boton) return;
    const id = boton.getAttribute("data-id");
    if (!id) return;

    if (boton.classList.contains("editar")) {
      cargarSolicitudEnFormulario(id);
    } else if (boton.classList.contains("eliminar")) {
      eliminarSolicitud(id);
    }
  });

  renderizarTabla();
});