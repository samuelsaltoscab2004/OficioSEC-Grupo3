document.addEventListener("DOMContentLoaded", () => {
  const CLAVE_STORAGE = "oficiosec_cotizaciones_elkin";

  const form = document.getElementById("form-cotizacion");
  const panelFormulario = document.getElementById("panel-formulario");
  const btnToggleForm = document.getElementById("btn-toggle-form");
  const btnCancelar = document.getElementById("btn-cancelar");
  const btnGuardar = document.getElementById("btn-guardar");
  const inputBuscar = document.getElementById("buscar");
  const tbody = document.getElementById("cuerpo-tabla-cotizaciones");
  const mensajeEstado = document.getElementById("mensaje-estado");

  const campos = {
    cliente: document.getElementById("cliente"),
    correo: document.getElementById("correo"),
    oficio: document.getElementById("oficio"),
    presupuesto: document.getElementById("presupuesto"),
    fecha: document.getElementById("fecha")
  };

  let cotizaciones = cargarCotizaciones();
  let idEditando = null;

  function cargarCotizaciones() {
    const guardados = localStorage.getItem(CLAVE_STORAGE);
    if (!guardados) return [];
    try {
      const datos = JSON.parse(guardados);
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  function guardarStorage() {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(cotizaciones));
  }

  function mostrarMensaje(texto, esError = false) {
    mensajeEstado.textContent = texto;
    mensajeEstado.style.color = esError ? "var(--color-error)" : "var(--color-exito)";
  }

  function mostrarError(idError, mensaje, inputElemento = null) {
    const elemError = document.getElementById(idError);
    if (elemError) elemError.textContent = mensaje;
    if (inputElemento) {
      if (mensaje) {
        inputElemento.classList.add("input-error");
      } else {
        inputElemento.classList.remove("input-error");
      }
    }
  }

  function obtenerPrioridadSeleccionada() {
    const radio = form.querySelector('input[name="prioridad"]:checked');
    return radio ? radio.value : "";
  }

  function obtenerIncluidosSeleccionados() {
    const checks = Array.from(form.querySelectorAll('input[name="incluye"]:checked'));
    return checks.map((chk) => chk.value);
  }

  function validarCliente() {
    const valor = campos.cliente.value.trim();
    if (!valor) {
      mostrarError("error-cliente", "Ingresa el nombre del cliente.", campos.cliente);
      return false;
    }
    if (valor.length < 3) {
      mostrarError("error-cliente", "El nombre debe tener al menos 3 caracteres.", campos.cliente);
      return false;
    }
    mostrarError("error-cliente", "", campos.cliente);
    return true;
  }

  function validarCorreo() {
    const valor = campos.correo.value.trim();
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!valor) {
      mostrarError("error-correo", "Ingresa un correo electrónico.", campos.correo);
      return false;
    }
    if (!regexCorreo.test(valor)) {
      mostrarError("error-correo", "Escribe un correo válido (ejemplo: usuario@dominio.com).", campos.correo);
      return false;
    }
    mostrarError("error-correo", "", campos.correo);
    return true;
  }

  function validarOficio() {
    const valor = campos.oficio.value;
    if (!valor) {
      mostrarError("error-oficio", "Selecciona un tipo de oficio.", campos.oficio);
      return false;
    }
    mostrarError("error-oficio", "", campos.oficio);
    return true;
  }

  function validarPresupuesto() {
    const valorNum = parseFloat(campos.presupuesto.value);
    if (campos.presupuesto.value.trim() === "" || Number.isNaN(valorNum)) {
      mostrarError("error-presupuesto", "Ingresa un presupuesto numérico.", campos.presupuesto);
      return false;
    }
    if (valorNum < 10 || valorNum > 10000) {
      mostrarError("error-presupuesto", "El presupuesto debe estar entre $10 y $10,000.", campos.presupuesto);
      return false;
    }
    mostrarError("error-presupuesto", "", campos.presupuesto);
    return true;
  }

  function validarFecha() {
    const valor = campos.fecha.value;
    if (!valor) {
      mostrarError("error-fecha", "Selecciona una fecha estimada.", campos.fecha);
      return false;
    }
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaIngresada = new Date(`${valor}T00:00:00`);
    if (fechaIngresada < hoy) {
      mostrarError("error-fecha", "La fecha no puede ser anterior a hoy.", campos.fecha);
      return false;
    }
    mostrarError("error-fecha", "", campos.fecha);
    return true;
  }

  function validarPrioridad() {
    if (!obtenerPrioridadSeleccionada()) {
      mostrarError("error-prioridad", "Selecciona una prioridad (Normal o Urgente).");
      return false;
    }
    mostrarError("error-prioridad", "");
    return true;
  }

  function validarIncluye() {
    if (obtenerIncluidosSeleccionados().length === 0) {
      mostrarError("error-incluye", "Marca al menos un concepto incluido.");
      return false;
    }
    mostrarError("error-incluye", "");
    return true;
  }

  function validarTodo() {
    const v1 = validarCliente();
    const v2 = validarCorreo();
    const v3 = validarOficio();
    const v4 = validarPresupuesto();
    const v5 = validarFecha();
    const v6 = validarPrioridad();
    const v7 = validarIncluye();
    return v1 && v2 && v3 && v4 && v5 && v6 && v7;
  }

  function limpiarErrores() {
    mostrarError("error-cliente", "", campos.cliente);
    mostrarError("error-correo", "", campos.correo);
    mostrarError("error-oficio", "", campos.oficio);
    mostrarError("error-presupuesto", "", campos.presupuesto);
    mostrarError("error-fecha", "", campos.fecha);
    mostrarError("error-prioridad", "");
    mostrarError("error-incluye", "");
  }

  function limpiarFormulario() {
    form.reset();
    limpiarErrores();
    idEditando = null;
    btnGuardar.textContent = "Guardar cotización";
  }

  function renderizarTabla() {
    const filtro = inputBuscar.value.trim().toLowerCase();
    const filtrados = cotizaciones.filter((item) => {
      return (
        item.cliente.toLowerCase().includes(filtro) ||
        item.correo.toLowerCase().includes(filtro) ||
        item.oficio.toLowerCase().includes(filtro)
      );
    });

    tbody.innerHTML = "";

    if (filtrados.length === 0) {
      const filaVacia = document.createElement("tr");
      filaVacia.innerHTML = `<td colspan="8">No hay cotizaciones registradas que coincidan.</td>`;
      tbody.appendChild(filaVacia);
      return;
    }

    filtrados.forEach((item) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${item.cliente}</td>
        <td>${item.correo}</td>
        <td>${item.oficio}</td>
        <td>$${Number(item.presupuesto).toFixed(2)}</td>
        <td>${item.fecha}</td>
        <td>${item.prioridad}</td>
        <td>${item.incluye.join(", ")}</td>
        <td>
          <button type="button" class="btn-accion btn-editar" data-id="${item.id}">Editar</button>
          <button type="button" class="btn-accion btn-eliminar" data-id="${item.id}">Eliminar</button>
        </td>
      `;
      tbody.appendChild(fila);
    });
  }

  btnToggleForm.addEventListener("click", () => {
    const estaOculto = panelFormulario.classList.contains("oculto");
    if (estaOculto) {
      panelFormulario.classList.remove("oculto");
      btnToggleForm.textContent = "− Ocultar formulario";
    } else {
      panelFormulario.classList.add("oculto");
      btnToggleForm.textContent = "+ Nueva cotización";
    }
  });

  btnCancelar.addEventListener("click", () => {
    limpiarFormulario();
    panelFormulario.classList.add("oculto");
    btnToggleForm.textContent = "+ Nueva cotización";
    mostrarMensaje("");
  });

  campos.cliente.addEventListener("input", validarCliente);
  campos.correo.addEventListener("input", validarCorreo);
  campos.oficio.addEventListener("change", validarOficio);
  campos.presupuesto.addEventListener("input", validarPresupuesto);
  campos.fecha.addEventListener("change", validarFecha);

  form.querySelectorAll('input[name="prioridad"]').forEach((radio) => {
    radio.addEventListener("change", validarPrioridad);
  });

  form.querySelectorAll('input[name="incluye"]').forEach((chk) => {
    chk.addEventListener("change", validarIncluye);
  });

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!validarTodo()) {
      mostrarMensaje("Revisa los campos marcados en rojo antes de guardar.", true);
      return;
    }

    const datosCotizacion = {
      id: idEditando || Date.now().toString(),
      cliente: campos.cliente.value.trim(),
      correo: campos.correo.value.trim(),
      oficio: campos.oficio.value,
      presupuesto: parseFloat(campos.presupuesto.value).toFixed(2),
      fecha: campos.fecha.value,
      prioridad: obtenerPrioridadSeleccionada(),
      incluye: obtenerIncluidosSeleccionados()
    };

    if (idEditando) {
      cotizaciones = cotizaciones.map((item) => (item.id === idEditando ? datosCotizacion : item));
      mostrarMensaje("Cotización actualizada correctamente.");
    } else {
      cotizaciones.push(datosCotizacion);
      mostrarMensaje("Cotización registrada correctamente.");
    }

    guardarStorage();
    renderizarTabla();
    limpiarFormulario();
    panelFormulario.classList.add("oculto");
    btnToggleForm.textContent = "+ Nueva cotización";
  });

  inputBuscar.addEventListener("input", renderizarTabla);

  tbody.addEventListener("click", (evento) => {
    const objetivo = evento.target;
    const id = objetivo.dataset.id;
    if (!id) return;

    if (objetivo.classList.contains("btn-editar")) {
      const registro = cotizaciones.find((item) => item.id === id);
      if (!registro) return;

      idEditando = registro.id;
      campos.cliente.value = registro.cliente;
      campos.correo.value = registro.correo;
      campos.oficio.value = registro.oficio;
      campos.presupuesto.value = registro.presupuesto;
      campos.fecha.value = registro.fecha;

      form.querySelectorAll('input[name="prioridad"]').forEach((radio) => {
        radio.checked = radio.value === registro.prioridad;
      });

      form.querySelectorAll('input[name="incluye"]').forEach((chk) => {
        chk.checked = registro.incluye.includes(chk.value);
      });

      limpiarErrores();
      panelFormulario.classList.remove("oculto");
      btnToggleForm.textContent = "− Ocultar formulario";
      btnGuardar.textContent = "Actualizar cotización";
      campos.cliente.focus();
      mostrarMensaje("Editando cotización seleccionada.");
    }

    if (objetivo.classList.contains("btn-eliminar")) {
      cotizaciones = cotizaciones.filter((item) => item.id !== id);
      guardarStorage();
      renderizarTabla();
      if (idEditando === id) {
        limpiarFormulario();
      }
      mostrarMensaje("Cotización eliminada.");
    }
  });

  renderizarTabla();
});