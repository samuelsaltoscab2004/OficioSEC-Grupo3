// CRUD de Profesionales con validaciones 100% JS y LocalStorage
// Autor: Alvarado Vargas Jostin Paul

const STORAGE_KEY = "oficios_profesionales";

const DATOS_INICIALES = [
  {
    nombre: "Carlos Mendoza López",
    correo: "carlos.mendoza@oficiosec.com",
    oficio: "Gasfitería",
    zona: "Norte de Guayaquil",
    tarifa: 18.0,
    fechaDisponible: "2026-12-03",
    modalidad: "Emergencias 24h",
    extras: ["Garantía escrita", "Materiales básicos"]
  },
  {
    nombre: "Andrea Zambrano Ortiz",
    correo: "andrea.zambrano@oficiosec.com",
    oficio: "Electricidad",
    zona: "Centro de Guayaquil",
    tarifa: 22.0,
    fechaDisponible: "2026-12-04",
    modalidad: "Ambas",
    extras: ["Garantía escrita", "Factura SRI"]
  },
  {
    nombre: "Roberto Paredes Silva",
    correo: "roberto.paredes@oficiosec.com",
    oficio: "Albañilería",
    zona: "Sur de Guayaquil",
    tarifa: 25.0,
    fechaDisponible: "2026-12-05",
    modalidad: "Domicilio",
    extras: ["Garantía escrita"]
  },
  {
    nombre: "Lucía Vera Cedeño",
    correo: "lucia.vera@oficiosec.com",
    oficio: "Limpieza",
    zona: "Samborondón",
    tarifa: 14.0,
    fechaDisponible: "2026-12-03",
    modalidad: "Domicilio",
    extras: ["Factura SRI", "Materiales básicos"]
  }
];

let profesionales = [];

function crearId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, "0")).join("");
}

function asignarIdsPendientes(lista) {
  return lista.map((perfil) => perfil.id ? perfil : { ...perfil, id: crearId() });
}

document.addEventListener("DOMContentLoaded", () => {
  const contenedorFormulario = document.getElementById("contenedorFormulario");
  const form = document.getElementById("formProfesional");
  const tituloFormulario = document.getElementById("tituloFormulario");
  const btnMostrarForm = document.getElementById("btnMostrarForm");
  const btnCancelar = document.getElementById("btnCancelar");
  const btnRestablecerDatos = document.getElementById("btnRestablecerDatos");
  const idProfesionalInput = document.getElementById("profesionalId");
  const alertaExito = document.getElementById("alertaExito");

  const inputNombre = document.getElementById("nombre");
  const inputCorreo = document.getElementById("correo");
  const selectOficio = document.getElementById("oficio");
  const selectZona = document.getElementById("zona");
  const inputTarifa = document.getElementById("tarifa");
  const inputFecha = document.getElementById("fechaDisponible");
  const grupoModalidad = document.getElementById("grupoModalidad");
  const grupoExtras = document.getElementById("grupoExtras");

  const inputBuscar = document.getElementById("buscar");
  const filtroOficioTabla = document.getElementById("filtroOficioTabla");
  const cuerpoTabla = document.getElementById("cuerpoTabla");
  const totalRegistros = document.getElementById("totalRegistros");
  const tarifaPromedio = document.getElementById("tarifaPromedio");

  // Cargar desde LocalStorage
  function cargarDatos() {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      try {
        const parsed = JSON.parse(guardado);
        profesionales = Array.isArray(parsed) ? parsed : [...DATOS_INICIALES];
      } catch {
        profesionales = [...DATOS_INICIALES];
      }
    } else {
      profesionales = [...DATOS_INICIALES];
    }
    if (!guardado || profesionales.some(perfil => !perfil.id)) {
      profesionales = asignarIdsPendientes(profesionales);
      guardarEnStorage();
    }
  }

  function guardarEnStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profesionales));
  }

  function mostrarAlerta(mensaje) {
    alertaExito.textContent = mensaje;
    alertaExito.style.display = "block";
    setTimeout(() => {
      alertaExito.style.display = "none";
    }, 3200);
  }

  // Helpers de validación
  function setError(elemento, idError, mensaje) {
    const errEl = document.getElementById(idError);
    if (mensaje) {
      errEl.textContent = mensaje;
      elemento.classList.add("input-error");
      return false;
    } else {
      errEl.textContent = "";
      elemento.classList.remove("input-error");
      return true;
    }
  }

  function validarNombre() {
    const val = inputNombre.value.trim();
    const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/;
    if (val === "") return setError(inputNombre, "errNombre", "El nombre completo es obligatorio.");
    if (val.length < 3) return setError(inputNombre, "errNombre", "Debe tener al menos 3 caracteres.");
    if (!soloLetras.test(val)) return setError(inputNombre, "errNombre", "Solo se permiten letras y espacios.");
    return setError(inputNombre, "errNombre", "");
  }

  function validarCorreo() {
    const val = inputCorreo.value.trim();
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (val === "") return setError(inputCorreo, "errCorreo", "El correo electrónico es obligatorio.");
    if (!regexCorreo.test(val)) return setError(inputCorreo, "errCorreo", "Ingrese un correo válido (ej. nombre@dominio.com).");
    return setError(inputCorreo, "errCorreo", "");
  }

  function validarOficio() {
    if (selectOficio.value === "") return setError(selectOficio, "errOficio", "Seleccione un tipo de oficio.");
    return setError(selectOficio, "errOficio", "");
  }

  function validarZona() {
    if (selectZona.value === "") return setError(selectZona, "errZona", "Seleccione una zona de cobertura.");
    return setError(selectZona, "errZona", "");
  }

  function validarTarifa() {
    const raw = inputTarifa.value.trim();
    const num = Number(raw);
    if (raw === "") return setError(inputTarifa, "errTarifa", "La tarifa por hora es obligatoria.");
    if (Number.isNaN(num)) return setError(inputTarifa, "errTarifa", "Debe ingresar un valor numérico.");
    if (num < 5 || num > 150) return setError(inputTarifa, "errTarifa", "La tarifa debe estar entre $5.00 y $150.00.");
    return setError(inputTarifa, "errTarifa", "");
  }

  function validarFecha() {
    const val = inputFecha.value;
    if (!val) return setError(inputFecha, "errFecha", "Seleccione la fecha de disponibilidad.");
    const anio = Number(val.split("-")[0]);
    if (anio < 2025 || anio > 2030) return setError(inputFecha, "errFecha", "Ingrese una fecha válida entre 2025 y 2030.");
    return setError(inputFecha, "errFecha", "");
  }

  function validarModalidad() {
    const seleccionado = document.querySelector('input[name="modalidad"]:checked');
    if (!seleccionado) return setError(grupoModalidad, "errModalidad", "Seleccione una modalidad de atención.");
    return setError(grupoModalidad, "errModalidad", "");
  }

  function validarExtras() {
    const seleccionados = document.querySelectorAll('input[name="extras"]:checked');
    if (seleccionados.length === 0) return setError(grupoExtras, "errExtras", "Seleccione al menos una garantía o servicio incluido.");
    return setError(grupoExtras, "errExtras", "");
  }

  function validarFormularioCompleto() {
    const v1 = validarNombre();
    const v2 = validarCorreo();
    const v3 = validarOficio();
    const v4 = validarZona();
    const v5 = validarTarifa();
    const v6 = validarFecha();
    const v7 = validarModalidad();
    const v8 = validarExtras();
    return v1 && v2 && v3 && v4 && v5 && v6 && v7 && v8;
  }

  function limpiarErrores() {
    document.querySelectorAll("small.error").forEach((el) => (el.textContent = ""));
    document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
  }

  function limpiarFormulario() {
    form.reset();
    idProfesionalInput.value = "";
    tituloFormulario.textContent = "Registrar Nuevo Profesional";
    limpiarErrores();
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Renderizado dinámico de la tabla
  function renderizarTabla() {
    const texto = inputBuscar.value.trim().toLowerCase();
    const oficioFiltro = filtroOficioTabla.value;
    cuerpoTabla.innerHTML = "";

    const filtrados = profesionales
      .filter((item) => {
        const coincideOficio = oficioFiltro === "Todos" || item.oficio === oficioFiltro;
        const cadena = `${item.nombre} ${item.correo} ${item.oficio} ${item.zona} ${item.modalidad}`.toLowerCase();
        const coincideTexto = texto === "" || cadena.includes(texto);
        return coincideOficio && coincideTexto;
      });

    if (filtrados.length === 0) {
      cuerpoTabla.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 20px; color: var(--color-texto-suave);">
            No existen registros que coincidan con la búsqueda.
          </td>
        </tr>`;
    } else {
      filtrados.forEach((item) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>
            <strong>${escapeHTML(item.nombre)}</strong><br>
            <span style="font-size: 0.84rem; color: var(--color-texto-suave);">${escapeHTML(item.correo)}</span>
          </td>
          <td><span class="badge-oficio">${escapeHTML(item.oficio)}</span></td>
          <td>${escapeHTML(item.zona)}</td>
          <td><strong>$${Number(item.tarifa).toFixed(2)}</strong></td>
          <td><span class="badge-estado">${escapeHTML(item.modalidad)}</span></td>
          <td>${escapeHTML(item.fechaDisponible)}</td>
          <td>${escapeHTML(item.extras.join(", "))}</td>
          <td>
            <div class="acciones-tabla">
              <button type="button" class="boton-secundario btn-editar" data-id="${escapeHTML(item.id)}">Editar</button>
              <button type="button" class="boton-peligro btn-eliminar" data-id="${escapeHTML(item.id)}">Eliminar</button>
            </div>
          </td>
        `;
        cuerpoTabla.appendChild(tr);
      });
    }

    // Actualizar indicadores
    totalRegistros.textContent = profesionales.length;
    if (profesionales.length > 0) {
      const suma = profesionales.reduce((acc, p) => acc + Number(p.tarifa), 0);
      tarifaPromedio.textContent = `$${(suma / profesionales.length).toFixed(2)}`;
    } else {
      tarifaPromedio.textContent = "$0.00";
    }
  }

  // Eventos de validación en tiempo real
  inputNombre.addEventListener("input", validarNombre);
  inputCorreo.addEventListener("input", validarCorreo);
  selectOficio.addEventListener("change", validarOficio);
  selectZona.addEventListener("change", validarZona);
  inputTarifa.addEventListener("input", validarTarifa);
  inputFecha.addEventListener("change", validarFecha);
  document.querySelectorAll('input[name="modalidad"]').forEach((r) => r.addEventListener("change", validarModalidad));
  document.querySelectorAll('input[name="extras"]').forEach((c) => c.addEventListener("change", validarExtras));

  // Mostrar / ocultar formulario
  btnMostrarForm.addEventListener("click", () => {
    limpiarFormulario();
    contenedorFormulario.classList.add("activo");
    inputNombre.focus();
  });

  btnCancelar.addEventListener("click", () => {
    limpiarFormulario();
    contenedorFormulario.classList.remove("activo");
  });

  // Guardar (Crear o Actualizar)
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validarFormularioCompleto()) return;

    const modalidadSel = document.querySelector('input[name="modalidad"]:checked').value;
    const extrasSel = Array.from(document.querySelectorAll('input[name="extras"]:checked')).map((el) => el.value);

    const idEdicion = idProfesionalInput.value;
    const registro = {
      id: idEdicion || crearId(),
      nombre: inputNombre.value.trim(),
      correo: inputCorreo.value.trim(),
      oficio: selectOficio.value,
      zona: selectZona.value,
      tarifa: Number(inputTarifa.value),
      fechaDisponible: inputFecha.value,
      modalidad: modalidadSel,
      extras: extrasSel
    };

    if (!idEdicion) {
      profesionales.unshift(registro);
      mostrarAlerta("Profesional registrado correctamente.");
    } else {
      const idx = profesionales.findIndex(perfil => perfil.id === idEdicion);
      if (idx === -1) {
        mostrarAlerta("El perfil que intentaba editar ya fue eliminado.");
        return;
      }
      profesionales[idx] = registro;
      mostrarAlerta("Datos del profesional actualizados correctamente.");
    }

    guardarEnStorage();
    renderizarTabla();
    limpiarFormulario();
    contenedorFormulario.classList.remove("activo");
  });

  // Delegación de eventos para Editar y Eliminar en la tabla
  cuerpoTabla.addEventListener("click", (e) => {
    const btnEditar = e.target.closest(".btn-editar");
    const btnEliminar = e.target.closest(".btn-eliminar");

    if (btnEditar) {
      const item = profesionales.find(perfil => perfil.id === btnEditar.dataset.id);
      if (!item) return;

      limpiarErrores();
      idProfesionalInput.value = item.id;
      tituloFormulario.textContent = "Editar Profesional";
      inputNombre.value = item.nombre;
      inputCorreo.value = item.correo;
      selectOficio.value = item.oficio;
      selectZona.value = item.zona;
      inputTarifa.value = item.tarifa;
      inputFecha.value = item.fechaDisponible;

      document.querySelectorAll('input[name="modalidad"]').forEach((r) => {
        r.checked = r.value === item.modalidad;
      });
      document.querySelectorAll('input[name="extras"]').forEach((c) => {
        c.checked = item.extras.includes(c.value);
      });

      contenedorFormulario.classList.add("activo");
      contenedorFormulario.scrollIntoView({ behavior: "smooth" });
    }

    if (btnEliminar) {
      const idx = profesionales.findIndex(perfil => perfil.id === btnEliminar.dataset.id);
      const item = profesionales[idx];
      if (!item) return;

      if (confirm(`¿Desea eliminar el perfil de ${item.nombre}?`)) {
        profesionales.splice(idx, 1);
        if (idProfesionalInput.value === item.id) {
          limpiarFormulario();
          contenedorFormulario.classList.remove("activo");
        }
        guardarEnStorage();
        renderizarTabla();
        mostrarAlerta("Registro eliminado correctamente.");
      }
    }
  });

  // Búsqueda y filtro en tiempo real
  inputBuscar.addEventListener("input", renderizarTabla);
  filtroOficioTabla.addEventListener("change", renderizarTabla);

  // Restablecer datos de demostración
  btnRestablecerDatos.addEventListener("click", () => {
    if (!confirm("Se reemplazarán todos los perfiles guardados por los de demostración. ¿Desea continuar?")) return;
    profesionales = asignarIdsPendientes(DATOS_INICIALES);
    limpiarFormulario();
    contenedorFormulario.classList.remove("activo");
    guardarEnStorage();
    renderizarTabla();
    mostrarAlerta("Se restablecieron los registros iniciales de demostración.");
  });

  // Inicialización
  cargarDatos();
  renderizarTabla();
});
