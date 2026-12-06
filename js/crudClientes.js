const CLAVE_CLIENTES = 'oficiosec_clientes';
const formulario = document.querySelector('#formulario');
const buscar = document.querySelector('#buscar');
const registros = document.querySelector('#registros');
const estado = document.querySelector('#estado');
const nuevo = document.querySelector('#nuevo');
const tituloFormulario = document.querySelector('#titulo-formulario');
const campos = ['nombre', 'apellido', 'correo', 'telefono', 'sector', 'fecha'];
let clienteEnEdicion = null;

function fechaLocal() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return hoy.getFullYear() + '-' + mes + '-' + dia;
}

const reglas = {
  nombre: (valor) => /^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,59}$/u.test(valor)
    ? '' : 'Escribe nombres válidos de 2 a 60 caracteres.',
  apellido: (valor) => /^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,59}$/u.test(valor)
    ? '' : 'Escribe apellidos válidos de 2 a 60 caracteres.',
  correo: (valor) => valor.length <= 120 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(valor)
    ? '' : 'Escribe un correo válido, por ejemplo, cliente@example.com.',
  telefono: (valor) => /^\+?[\d ()-]+$/.test(valor) && /^\d{7,15}$/.test(valor.replace(/\D/g, ''))
    ? '' : 'Escribe un teléfono de 7 a 15 dígitos.',
  sector: (valor) => valor.length >= 2 && valor.length <= 80
    ? '' : 'Escribe un sector de 2 a 80 caracteres.',
  fecha: (valor) => /^\d{4}-\d{2}-\d{2}$/.test(valor) && valor <= fechaLocal()
    ? '' : 'Selecciona una fecha de registro hasta el día de hoy.'
};

function leerClientes() {
  const clientes = JSON.parse(localStorage.getItem(CLAVE_CLIENTES) ?? '[]');
  if (!Array.isArray(clientes) || clientes.some((cliente) =>
    !cliente || typeof cliente !== 'object' || !['number', 'string'].includes(typeof cliente.id)
  )) {
    throw new Error('Formato de almacenamiento inválido');
  }
  return clientes;
}

function informar(mensaje, tipo = '') {
  estado.textContent = mensaje;
  estado.dataset.tipo = tipo;
}

function validarCampo(campo) {
  const entrada = formulario.elements.namedItem(campo);
  const mensaje = reglas[campo](entrada.value.trim());
  document.getElementById('error-' + campo).textContent = mensaje;
  entrada.classList.toggle('input-error', Boolean(mensaje));
  entrada.setAttribute('aria-invalid', String(Boolean(mensaje)));
  return !mensaje;
}

function ajustarFormulario(cliente = null) {
  formulario.reset();
  clienteEnEdicion = cliente?.id ?? null;
  tituloFormulario.textContent = cliente ? 'Editar cliente' : 'Nuevo cliente';
  campos.forEach((campo) => {
    const entrada = formulario.elements.namedItem(campo);
    entrada.value = cliente?.[campo] ?? '';
    entrada.classList.remove('input-error');
    entrada.removeAttribute('aria-invalid');
    document.getElementById('error-' + campo).textContent = '';
  });
}

function abrirFormulario(cliente = null) {
  ajustarFormulario(cliente);
  if (!cliente) formulario.elements.namedItem('fecha').value = fechaLocal();
  informar('');
  formulario.hidden = false;
  nuevo.setAttribute('aria-expanded', 'true');
  nuevo.textContent = 'Cerrar formulario';
  formulario.elements.namedItem('nombre').focus();
}

function cerrarFormulario() {
  if (estado.dataset.tipo === 'error') informar('');
  ajustarFormulario();
  formulario.hidden = true;
  nuevo.setAttribute('aria-expanded', 'false');
  nuevo.textContent = 'Nuevo cliente';
  nuevo.focus();
}

function normalizar(valor) {
  return String(valor ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function mostrarClientes() {
  let clientes;
  try {
    clientes = leerClientes();
  } catch {
    registros.replaceChildren();
    informar('No se pudieron leer los registros del navegador.', 'error');
    return;
  }

  const consulta = normalizar(buscar.value.trim());
  const visibles = clientes.filter((cliente) =>
    normalizar(campos.map((campo) => cliente[campo]).join(' ')).includes(consulta)
  );

  registros.replaceChildren();
  if (!visibles.length) {
    const celda = registros.insertRow().insertCell();
    celda.colSpan = 7;
    celda.textContent = consulta ? 'No hay clientes que coincidan con la búsqueda.' : 'Todavía no hay clientes registrados.';
    return;
  }

  visibles.forEach((cliente) => {
    const fila = registros.insertRow();
    campos.forEach((campo) => {
      const valor = String(cliente[campo] ?? '');
      fila.insertCell().textContent = campo === 'fecha' ? valor.split('-').reverse().join('/') : valor;
    });

    const acciones = fila.insertCell();
    const controles = document.createElement('div');
    controles.className = 'acciones';
    ['Editar', 'Eliminar'].forEach((accion) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = accion === 'Eliminar' ? 'secundario eliminar' : 'secundario';
      boton.dataset.accion = accion;
      boton.dataset.id = cliente.id;
      boton.textContent = accion;
      boton.setAttribute('aria-label', accion + ' a ' + cliente.nombre + ' ' + cliente.apellido);
      controles.append(boton);
    });
    acciones.append(controles);
  });
}

function guardarClientes(clientes, mensaje) {
  try {
    localStorage.setItem(CLAVE_CLIENTES, JSON.stringify(clientes));
  } catch {
    informar('No se pudieron guardar los cambios en el navegador.', 'error');
    return false;
  }

  informar(mensaje, 'exito');
  mostrarClientes();
  return true;
}

nuevo.addEventListener('click', () => {
  if (formulario.hidden) abrirFormulario();
  else cerrarFormulario();
});
document.querySelector('#cancelar').addEventListener('click', cerrarFormulario);
buscar.addEventListener('input', mostrarClientes);

campos.forEach((campo) => {
  const entrada = formulario.elements.namedItem(campo);
  entrada.addEventListener('input', () => validarCampo(campo));
  entrada.addEventListener('blur', () => {
    if (!formulario.hidden) validarCampo(campo);
  });
});

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const invalidos = campos.filter((campo) => !validarCampo(campo));
  if (invalidos.length) {
    formulario.elements.namedItem(invalidos[0]).focus();
    informar('Revisa los campos marcados antes de guardar.', 'error');
    return;
  }

  const datos = Object.fromEntries(campos.map((campo) => [
    campo, formulario.elements.namedItem(campo).value.trim()
  ]));

  try {
    const clientes = leerClientes();
    const indice = clientes.findIndex((cliente) => cliente.id === clienteEnEdicion);
    if (clienteEnEdicion !== null && indice === -1) {
      informar('Este cliente ya no está disponible. Cierra el formulario para continuar.', 'error');
      return;
    }

    if (indice === -1) {
      const id = globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
      clientes.push({ id, ...datos });
    } else {
      clientes[indice] = { id: clienteEnEdicion, ...datos };
    }

    if (guardarClientes(clientes, indice === -1 ? 'Cliente registrado.' : 'Cliente actualizado.')) {
      cerrarFormulario();
    }
  } catch {
    informar('No se pudieron leer los registros existentes.', 'error');
  }
});

registros.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;

  try {
    const clientes = leerClientes();
    const cliente = clientes.find((registro) => String(registro.id) === boton.dataset.id);
    if (!cliente) {
      mostrarClientes();
      return;
    }

    if (boton.dataset.accion === 'Editar') {
      abrirFormulario(cliente);
      return;
    }

    if (!window.confirm('¿Eliminar a ' + cliente.nombre + ' ' + cliente.apellido + '?')) return;
    if (guardarClientes(clientes.filter((registro) => registro.id !== cliente.id), 'Cliente eliminado.')) {
      if (clienteEnEdicion === cliente.id) cerrarFormulario();
      else buscar.focus();
    }
  } catch {
    informar('No se pudieron leer los registros existentes.', 'error');
  }
});

window.addEventListener('storage', (evento) => {
  if (evento.key === CLAVE_CLIENTES || evento.key === null) mostrarClientes();
});

mostrarClientes();
