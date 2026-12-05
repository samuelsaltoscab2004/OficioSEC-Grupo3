const CLAVE_RESENAS = "resenas_oficiosec_john";
let resenas = JSON.parse(localStorage.getItem(CLAVE_RESENAS)) || [];

const formulario = document.getElementById("contenedor-form");
const idInput = document.getElementById("resena-id");
const cliente = document.getElementById("cliente");
const oficio = document.getElementById("oficio");
const calificacion = document.getElementById("calificacion");
const fecha = document.getElementById("fecha");
const recomienda = document.getElementById("recomienda");
const comentario = document.getElementById("comentario");
const cuerpoTabla = document.getElementById("tabla-resenas");
const buscarInput = document.getElementById("buscar");

document.getElementById("btn-toggle-form").addEventListener("click", () => {
  limpiarFormulario();
  formulario.classList.add("visible");
});

document.getElementById("btn-cancelar").addEventListener("click", () => {
  formulario.classList.remove("visible");
  limpiarFormulario();
});

document.getElementById("form-resena").addEventListener("submit", (e) => {
  e.preventDefault();
  guardar();
});

buscarInput.addEventListener("input", buscar);

cliente.addEventListener("input", validarCliente);
oficio.addEventListener("change", validarOficio);
calificacion.addEventListener("input", validarCalificacion);
fecha.addEventListener("change", validarFecha);
recomienda.addEventListener("change", validarRecomienda);
comentario.addEventListener("input", validarComentario);

function marcarError(campo, idError, mensaje) {
  campo.classList.add("input-error");
  document.getElementById(idError).textContent = mensaje;
}

function quitarError(campo, idError) {
  campo.classList.remove("input-error");
  document.getElementById(idError).textContent = "";
}

function limpiarErrores() {
  document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  document.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
}

function limpiarFormulario() {
  idInput.value = "";
  cliente.value = "";
  oficio.value = "";
  calificacion.value = "";
  fecha.value = "";
  recomienda.checked = false;
  comentario.value = "";
  limpiarErrores();
}

function validarCliente() {
  const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  if (cliente.value.trim().length < 3 || !regex.test(cliente.value.trim())) {
    marcarError(cliente, "error-cliente", "Ingrese un nombre válido (mínimo 3 letras)");
    return false;
  }
  quitarError(cliente, "error-cliente");
  return true;
}

function validarOficio() {
  if (!oficio.value) {
    marcarError(oficio, "error-oficio", "Seleccione un oficio");
    return false;
  }
  quitarError(oficio, "error-oficio");
  return true;
}

function validarCalificacion() {
  const valor = Number(calificacion.value);
  if (calificacion.value === "" || isNaN(valor) || valor < 1 || valor > 5) {
    marcarError(calificacion, "error-calificacion", "Calificación entre 1 y 5");
    return false;
  }
  quitarError(calificacion, "error-calificacion");
  return true;
}

function validarFecha() {
  if (!fecha.value) {
    marcarError(fecha, "error-fecha", "Seleccione una fecha");
    return false;
  }
  quitarError(fecha, "error-fecha");
  return true;
}

function validarRecomienda() {
  if (!recomienda.checked) {
    marcarError(recomienda, "error-recomienda", "Debe confirmar la recomendación");
    return false;
  }
  quitarError(recomienda, "error-recomienda");
  return true;
}

function validarComentario() {
  if (comentario.value.trim().length < 8) {
    marcarError(comentario, "error-comentario", "Escriba al menos 8 caracteres");
    return false;
  }
  quitarError(comentario, "error-comentario");
  return true;
}

function guardar() {
  const validaciones = [
    validarCliente(),
    validarOficio(),
    validarCalificacion(),
    validarFecha(),
    validarRecomienda(),
    validarComentario()
  ];

  if (validaciones.includes(false)) {
    return;
  }

  const nuevaResena = {
    id: idInput.value ? Number(idInput.value) : Date.now(),
    cliente: cliente.value.trim(),
    oficio: oficio.value,
    calificacion: Number(calificacion.value),
    fecha: fecha.value,
    recomienda: recomienda.checked ? "Sí" : "No",
    comentario: comentario.value.trim()
  };

  if (idInput.value) {
    resenas = resenas.map((item) => (item.id === nuevaResena.id ? nuevaResena : item));
  } else {
    resenas.push(nuevaResena);
  }

  localStorage.setItem(CLAVE_RESENAS, JSON.stringify(resenas));
  actualizarTabla(resenas);
  formulario.classList.remove("visible");
  limpiarFormulario();
}

function actualizarTabla(lista) {
  cuerpoTabla.innerHTML = "";
  lista.forEach((r) => {
    cuerpoTabla.innerHTML += `
      <tr>
        <td>${r.cliente}</td>
        <td>${r.oficio}</td>
        <td>${r.calificacion} / 5</td>
        <td>${r.fecha}</td>
        <td>${r.recomienda}</td>
        <td>${r.comentario}</td>
        <td>
          <button type="button" class="btn-editar" onclick="editar(${r.id})">Editar</button>
          <button type="button" class="btn-eliminar" onclick="eliminar(${r.id})">Eliminar</button>
        </td>
      </tr>
    `;
  });
}

function buscar() {
  const texto = buscarInput.value.toLowerCase().trim();
  const filtradas = resenas.filter(
    (r) =>
      r.cliente.toLowerCase().includes(texto) ||
      r.oficio.toLowerCase().includes(texto) ||
      r.comentario.toLowerCase().includes(texto)
  );
  actualizarTabla(filtradas);
}

function editar(id) {
  const encontrada = resenas.find((r) => r.id === id);
  if (!encontrada) return;

  limpiarFormulario();
  idInput.value = encontrada.id;
  cliente.value = encontrada.cliente;
  oficio.value = encontrada.oficio;
  calificacion.value = encontrada.calificacion;
  fecha.value = encontrada.fecha;
  recomienda.checked = encontrada.recomienda === "Sí";
  comentario.value = encontrada.comentario;
  formulario.classList.add("visible");
}

function eliminar(id) {
  resenas = resenas.filter((r) => r.id !== id);
  localStorage.setItem(CLAVE_RESENAS, JSON.stringify(resenas));
  actualizarTabla(resenas);
}

actualizarTabla(resenas);