/* js/crudServicios.js — OficiosEC · Chancay Parraga Bryan Manuel
   CRUD de servicios, tarifas y disponibilidad (Parte 2 de la rúbrica).
   - localStorage con clave propia del módulo
   - tabla dinámica + buscador en tiempo real (#buscar)
   - validaciones 100% JavaScript (tiempo real y al guardar)
   - mensajería small.error + borde .input-error
   Sin librerías; sin validaciones nativas (no required/pattern). */

// clave distinta por módulo (cada integrante la suya)
const CLAVE = "oficiosecServicios";

// leo el localStorage tolerando datos corruptos: si falla, empiezo vacío
function leerServicios() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
}

// estado en memoria: fuente de verdad de la tabla
let servicios = leerServicios();

// accesos al DOM (guardados una sola vez)
const formulario = document.getElementById("formulario");
const tituloFormulario = document.getElementById("tituloFormulario");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const sinRegistros = document.getElementById("sinRegistros");
const totalRegistros = document.getElementById("totalRegistros");
const buscar = document.getElementById("buscar");

const campos = {
  id: document.getElementById("id"),
  nombre: document.getElementById("nombre"),
  profesional: document.getElementById("profesional"),
  categoria: document.getElementById("categoria"),
  tarifa: document.getElementById("tarifa"),
  correo: document.getElementById("correo"),
  fecha: document.getElementById("fecha"),
};

/* ============ VALIDACIONES (solo JavaScript) ============ */

// nombre: obligatorio, solo letras/números/espacios, 3+ caracteres
function validarNombre() {
  const expresion = /^[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ0-9\s]{3,}$/;
  if (!campos.nombre.value.trim()) {
    ponerError("errorNombre", "El nombre del servicio es obligatorio", campos.nombre);
    return false;
  }
  if (!expresion.test(campos.nombre.value.trim())) {
    ponerError("errorNombre", "Solo letras, números y espacios (mínimo 3)", campos.nombre);
    return false;
  }
  quitarError("errorNombre", campos.nombre);
  return true;
}

// profesional: obligatorio, solo letras y espacios
function validarProfesional() {
  const expresion = /^[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ\s]{5,}$/;
  if (!campos.profesional.value.trim()) {
    ponerError("errorProfesional", "El nombre del profesional es obligatorio", campos.profesional);
    return false;
  }
  if (!expresion.test(campos.profesional.value.trim())) {
    ponerError("errorProfesional", "Solo letras y espacios (mínimo 5)", campos.profesional);
    return false;
  }
  quitarError("errorProfesional", campos.profesional);
  return true;
}

// categoría: el select sin tocar tiene value vacío
function validarCategoria() {
  if (!campos.categoria.value) {
    ponerError("errorCategoria", "Debe seleccionar una categoría", campos.categoria);
    return false;
  }
  quitarError("errorCategoria", campos.categoria);
  return true;
}

// tarifa: número entre 1 y 500 con hasta dos decimales (rango de la lógica
// del negocio). El formato lo comprueba JavaScript; sin atributos nativos.
function validarTarifa() {
  const texto = campos.tarifa.value.trim();
  const expresion = /^-?[0-9]+(\.[0-9]{1,2})?$/;
  if (!texto) {
    ponerError("errorTarifa", "La tarifa es obligatoria", campos.tarifa);
    return false;
  }
  if (!expresion.test(texto)) {
    ponerError("errorTarifa", "Solo números de hasta dos decimales (ej: 12.50)", campos.tarifa);
    return false;
  }
  const valor = parseFloat(texto);
  if (valor < 1 || valor > 500) {
    ponerError("errorTarifa", "La tarifa debe estar entre 1 y 500 USD", campos.tarifa);
    return false;
  }
  quitarError("errorTarifa", campos.tarifa);
  return true;
}

// correo: formato con expresión regular del curso
function validarCorreo() {
  const expresion = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!campos.correo.value.trim()) {
    ponerError("errorCorreo", "El correo es obligatorio", campos.correo);
    return false;
  }
  if (!expresion.test(campos.correo.value.trim())) {
    ponerError("errorCorreo", "Formato de correo no válido", campos.correo);
    return false;
  }
  quitarError("errorCorreo", campos.correo);
  return true;
}

// fecha: obligatoria y no anterior a hoy
function validarFecha() {
  if (!campos.fecha.value) {
    ponerError("errorFecha", "La fecha de disponibilidad es obligatoria", campos.fecha);
    return false;
  }
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const elegida = new Date(campos.fecha.value + "T00:00:00");
  if (elegida < hoy) {
    ponerError("errorFecha", "La fecha no puede ser anterior a hoy", campos.fecha);
    return false;
  }
  quitarError("errorFecha", campos.fecha);
  return true;
}

// disponibilidad: al menos un radio del grupo marcado
function validarDisponibilidad() {
  const marcado = document.querySelector('input[name="disponibilidad"]:checked');
  if (!marcado) {
    ponerError("errorDisponibilidad", "Debe seleccionar la disponibilidad", null);
    return false;
  }
  quitarError("errorDisponibilidad", null);
  return true;
}

// cobertura: mínimo un cantón marcado (checkbox)
function validarCobertura() {
  const marcados = document.querySelectorAll('input[name="cobertura[]"]:checked').length;
  if (marcados < 1) {
    ponerError("errorCobertura", "Seleccione al menos un cantón de cobertura", null);
    return false;
  }
  quitarError("errorCobertura", null);
  return true;
}

// escribe el mensaje y pinta el borde rojo (.input-error)
function ponerError(idError, mensaje, input) {
  document.getElementById(idError).textContent = mensaje;
  if (input) input.classList.add("input-error");
}

// limpia mensaje y borde
function quitarError(idError, input) {
  document.getElementById(idError).textContent = "";
  if (input) input.classList.remove("input-error");
}

function limpiarErrores() {
  document.querySelectorAll("small.error").forEach(function (e) { e.textContent = ""; });
  document.querySelectorAll(".input-error").forEach(function (e) { e.classList.remove("input-error"); });
}

/* ============ GUARDAR (crear o actualizar) ============ */

function guardar() {
  // junto los veredictos; si hay un false, no guardo (patrón del docente)
  const validaciones = [
    validarNombre(),
    validarProfesional(),
    validarCategoria(),
    validarTarifa(),
    validarCorreo(),
    validarFecha(),
    validarDisponibilidad(),
    validarCobertura(),
  ];
  if (validaciones.includes(false)) {
    return;
  }

  // armo el registro leyendo el DOM
  const coberturas = [];
  document.querySelectorAll('input[name="cobertura[]"]:checked').forEach(function (c) {
    coberturas.push(c.value);
  });
  const registro = {
    nombre: campos.nombre.value.trim(),
    profesional: campos.profesional.value.trim(),
    categoria: campos.categoria.value,
    tarifa: parseFloat(campos.tarifa.value),
    correo: campos.correo.value.trim(),
    fecha: campos.fecha.value,
    disponibilidad: document.querySelector('input[name="disponibilidad"]:checked').value,
    cobertura: coberturas.join(", "),
  };

  if (campos.id.value) {
    // ACTUALIZAR: busco por id y reemplazo conservando el id original
    const id = Number(campos.id.value);
    registro.id = id;
    servicios = servicios.map(function (s) { return s.id === id ? registro : s; });
  } else {
    // CREAR: id nuevo a partir de tiempo en ms
    registro.id = Date.now();
    servicios.push(registro);
  }

  persistir();
  actualizarTabla(servicios);
  cerrarFormulario();
}

/* ============ TABLA DINÁMICA ============ */

// escapa el HTML de los valores para no inyectar código al renderizar
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function actualizarTabla(lista) {
  cuerpoTabla.innerHTML = "";
  lista.forEach(function (s) {
    cuerpoTabla.innerHTML += `
      <tr>
        <td>${escapar(s.categoria)}</td>
        <td>${escapar(s.nombre)}</td>
        <td>${escapar(s.profesional)}</td>
        <td>$${s.tarifa.toFixed(2)}</td>
        <td>${escapar(s.correo)}</td>
        <td>${s.fecha}</td>
        <td>${escapar(s.disponibilidad)}</td>
        <td>${escapar(s.cobertura)}</td>
        <td class="acciones-tabla">
          <button type="button" class="btn-editar" data-id="${s.id}">Editar</button>
          <button type="button" class="btn-eliminar" data-id="${s.id}">Eliminar</button>
        </td>
      </tr>`;
  });
  const hayDatos = lista.length > 0;
  sinRegistros.classList.toggle("oculto", hayDatos);
  totalRegistros.textContent = lista.length + (lista.length === 1 ? " registro" : " registros");
}

/* ============ BUSCADOR EN TIEMPO REAL ============ */

function buscarServicios() {
  const texto = buscar.value.toLowerCase().trim();
  const filtrados = servicios.filter(function (s) {
    return (
      s.nombre.toLowerCase().includes(texto) ||
      s.profesional.toLowerCase().includes(texto) ||
      s.categoria.toLowerCase().includes(texto) ||
      s.correo.toLowerCase().includes(texto) ||
      s.cobertura.toLowerCase().includes(texto)
    );
  });
  actualizarTabla(filtrados);
}

/* ============ EDITAR / ELIMINAR (delegación en la tabla) ============ */

function editar(id) {
  const servicio = servicios.find(function (s) { return s.id === id; });
  if (!servicio) return;
  abrirFormulario("Editar Servicio");
  campos.id.value = servicio.id;
  campos.nombre.value = servicio.nombre;
  campos.profesional.value = servicio.profesional;
  campos.categoria.value = servicio.categoria;
  campos.tarifa.value = servicio.tarifa;
  campos.correo.value = servicio.correo;
  campos.fecha.value = servicio.fecha;
  // radio de disponibilidad según el valor guardado
  document.querySelectorAll('input[name="disponibilidad"]').forEach(function (r) {
    r.checked = r.value === servicio.disponibilidad;
  });
  // checkboxes de cobertura (guardo texto plano separado por comas)
  const cantones = servicio.cobertura.split(", ");
  document.querySelectorAll('input[name="cobertura[]"]').forEach(function (c) {
    c.checked = cantones.includes(c.value);
  });
  // al editar se asume la fecha original sigue siendo válida; se revalida al guardar
}

function eliminar(id) {
  const confirmado = confirm("¿Eliminar este servicio? Esta acción no se puede deshacer.");
  if (!confirmado) return;
  servicios = servicios.filter(function (s) { return s.id !== id; });
  persistir();
  actualizarTabla(servicios);
}

/* ============ FORMULARIO DESPLEGABLE ============ */

function abrirFormulario(titulo) {
  tituloFormulario.textContent = titulo;
  formulario.classList.add("visible");   // none/block: igual patrón del docente
}

function cerrarFormulario() {
  formulario.classList.remove("visible");
  limpiarFormulario();
}

function limpiarFormulario() {
  campos.id.value = "";
  campos.nombre.value = "";
  campos.profesional.value = "";
  campos.categoria.value = "";
  campos.tarifa.value = "";
  campos.correo.value = "";
  campos.fecha.value = "";
  document.querySelectorAll('input[name="disponibilidad"]').forEach(function (r) { r.checked = false; });
  document.querySelectorAll('input[name="cobertura[]"]').forEach(function (c) { c.checked = false; });
  limpiarErrores();
}

/* ============ PERSISTENCIA ============ */

function persistir() {
  localStorage.setItem(CLAVE, JSON.stringify(servicios));
}

/* ============ EVENTOS (addEventListener) ============ */

document.addEventListener("DOMContentLoaded", function () {
  // barra del CRUD
  document.getElementById("btnNuevo").addEventListener("click", function () {
    limpiarFormulario();
    abrirFormulario("Registrar Servicio");
  });
  document.getElementById("btnGuardar").addEventListener("click", guardar);
  document.getElementById("btnCancelar").addEventListener("click", cerrarFormulario);
  buscar.addEventListener("input", buscarServicios);

  // validación en tiempo real: "input" mientras escribe; "change" al soltar/marcar
  campos.nombre.addEventListener("input", validarNombre);
  campos.profesional.addEventListener("input", validarProfesional);
  campos.categoria.addEventListener("change", validarCategoria);
  campos.tarifa.addEventListener("input", validarTarifa);
  campos.correo.addEventListener("input", validarCorreo);
  campos.fecha.addEventListener("change", validarFecha);
  document.querySelectorAll('input[name="disponibilidad"]').forEach(function (radio) {
    radio.addEventListener("change", validarDisponibilidad);
  });
  document.querySelectorAll('input[name="cobertura[]"]').forEach(function (check) {
    check.addEventListener("change", validarCobertura);
  });

  // delegación de eventos: la tabla escucha los clics de Editar/Eliminar
  cuerpoTabla.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button[data-id]");
    if (!boton) return;
    const id = Number(boton.getAttribute("data-id"));
    if (boton.classList.contains("btn-editar")) editar(id);
    if (boton.classList.contains("btn-eliminar")) eliminar(id);
  });

  // Enter dentro del formulario: guardo en vez de recargar la página
  // (submit implícito cancelado, el guardado sigue siendo por botón)
  document.getElementById("formServicio").addEventListener("submit", function (evento) {
    evento.preventDefault();
    guardar();
  });

  actualizarTabla(servicios);
});
