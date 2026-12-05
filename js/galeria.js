const trabajos = [
  {
    id: 1,
    titulo: "Instalación de tubería termofusión",
    categoria: "Gasfitería",
    profesional: "Carlos Mendoza",
    sector: "Urdesa Central",
    duracion: "1 día",
    calificacion: "4.9 / 5",
    descripcion: "Cambio completo de red de agua potable en vivienda.",
    imagen: "img/trabajo1.jpg"
  },
  {
    id: 2,
    titulo: "Tablero eléctrico residencial 220V",
    categoria: "Electricidad",
    profesional: "Luis Andrade",
    sector: "Alborada 9na Etapa",
    duracion: "6 horas",
    calificacion: "5.0 / 5",
    descripcion: "Revisión de breakers térmicos y balanceo de cargas.",
    imagen: "img/trabajo2.jpg"
  },
  {
    id: 3,
    titulo: "Mueble aéreo de cocina en melamina",
    categoria: "Carpintería",
    profesional: "Marco Villalba",
    sector: "Ceibos Norte",
    duracion: "3 días",
    calificacion: "4.8 / 5",
    descripcion: "Mueble a medida con bisagras de cierre suave.",
    imagen: "img/trabajo3.jpg"
  },
  {
    id: 4,
    titulo: "Enlucido y porcelanato en patio",
    categoria: "Albañilería",
    profesional: "Jorge Zambrano",
    sector: "Samanes 4",
    duracion: "4 días",
    calificacion: "4.9 / 5",
    descripcion: "Nivelación de piso e instalación de porcelanato.",
    imagen: "img/trabajo4.jpg"
  }
];

let posicion = 0;

const imgCarrusel = document.getElementById("carrusel-img");
const catCarrusel = document.getElementById("carrusel-categoria");
const titCarrusel = document.getElementById("carrusel-titulo");
const descCarrusel = document.getElementById("carrusel-desc");
const profCarrusel = document.getElementById("carrusel-prof");
const secCarrusel = document.getElementById("carrusel-sector");
const indCarrusel = document.getElementById("carrusel-indicador");
const gridTrabajos = document.getElementById("grid-trabajos");
const modal = document.getElementById("modal-detalle");

function mostrarCarrusel() {
  const actual = trabajos[posicion];
  imgCarrusel.src = actual.imagen;
  imgCarrusel.alt = actual.titulo;
  catCarrusel.textContent = actual.categoria;
  titCarrusel.textContent = actual.titulo;
  descCarrusel.textContent = actual.descripcion;
  profCarrusel.textContent = actual.profesional;
  secCarrusel.textContent = actual.sector;
  indCarrusel.textContent = (posicion + 1) + " / " + trabajos.length;
}

document.getElementById("btn-prev").addEventListener("click", function () {
  posicion--;
  if (posicion < 0) {
    posicion = trabajos.length - 1;
  }
  mostrarCarrusel();
});

document.getElementById("btn-next").addEventListener("click", function () {
  posicion++;
  if (posicion >= trabajos.length) {
    posicion = 0;
  }
  mostrarCarrusel();
});

function mostrarTarjetas(filtro) {
  gridTrabajos.innerHTML = "";

  trabajos.forEach(function (trabajo) {
    if (filtro === "Todos" || trabajo.categoria === filtro) {
      gridTrabajos.innerHTML += `
        <article class="tarjeta-trabajo">
          <img src="${trabajo.imagen}" alt="${trabajo.titulo}">
          <div class="tarjeta-cuerpo">
            <span class="etiqueta-oficio">${trabajo.categoria}</span>
            <h3 style="font-size: 1.1rem; color: #1B3B5F;">${trabajo.titulo}</h3>
            <p style="color: #4B5563; font-size: 0.95rem;">${trabajo.descripcion}</p>
            <button type="button" class="btn-oficio" style="margin-top: auto;" onclick="abrirFicha(${trabajo.id})">Ver ficha técnica</button>
          </div>
        </article>
      `;
    }
  });
}

function abrirFicha(id) {
  for (let i = 0; i < trabajos.length; i++) {
    if (trabajos[i].id === id) {
      document.getElementById("modal-titulo").textContent = trabajos[i].titulo;
      document.getElementById("modal-info").textContent = trabajos[i].categoria + " • Sector: " + trabajos[i].sector;
      document.getElementById("modal-extra").textContent =
        "Profesional: " + trabajos[i].profesional + " | Tiempo: " + trabajos[i].duracion + " | Valoración: " + trabajos[i].calificacion;
      modal.classList.add("abierto");
      break;
    }
  }
}

document.getElementById("btn-cerrar-modal").addEventListener("click", function () {
  modal.classList.remove("abierto");
});

modal.addEventListener("click", function (e) {
  if (e.target === modal) {
    modal.classList.remove("abierto");
  }
});

document.querySelectorAll("button[data-filtro]").forEach(function (boton) {
  boton.addEventListener("click", function () {
    document.querySelectorAll("button[data-filtro]").forEach(function (b) {
      b.classList.remove("activo");
    });
    boton.classList.add("activo");
    mostrarTarjetas(boton.dataset.filtro);
  });
});

mostrarCarrusel();
mostrarTarjetas("Todos");