// Interactividad DOM para index.html - Autor: Alvarado Vargas Jostin Paul
document.addEventListener("DOMContentLoaded", () => {
  const botonesFiltro = document.querySelectorAll("button[data-oficio]");
  const inputBusqueda = document.getElementById("busquedaRapida");
  const tarjetas = document.querySelectorAll("#lista-profesionales .tarjeta-oficio");
  const contador = document.getElementById("contador-resultados");
  const mensajeVacio = document.getElementById("mensajeVacio");
  const listaProfesionales = document.getElementById("lista-profesionales");
  const btnCambiarVista = document.getElementById("btnCambiarVista");
  const btnModoOscuro = document.getElementById("btnModoOscuro");
  const botonesContacto = document.querySelectorAll(".btn-ver-contacto");

  let oficioActivo = "Todos";

  function aplicarFiltros() {
    const texto = inputBusqueda.value.trim().toLowerCase();
    let visibles = 0;

    tarjetas.forEach((tarjeta) => {
      const oficio = tarjeta.getAttribute("data-oficio");
      const contenido = tarjeta.textContent.toLowerCase();
      const coincideOficio = oficioActivo === "Todos" || oficio === oficioActivo;
      const coincideTexto = texto === "" || contenido.includes(texto);

      if (coincideOficio && coincideTexto) {
        tarjeta.style.display = "flex";
        visibles++;
      } else {
        tarjeta.style.display = "none";
      }
    });

    contador.textContent = `Mostrando ${visibles} profesional${visibles === 1 ? "" : "es"} disponible${visibles === 1 ? "" : "s"}`;
    mensajeVacio.style.display = visibles === 0 ? "block" : "none";
  }

  // Evento click en botones de categoría
  botonesFiltro.forEach((btn) => {
    btn.addEventListener("click", () => {
      botonesFiltro.forEach((b) => b.classList.remove("filtro-activo"));
      btn.classList.add("filtro-activo");
      oficioActivo = btn.getAttribute("data-oficio");
      aplicarFiltros();
    });
  });

  // Evento input para búsqueda en tiempo real
  inputBusqueda.addEventListener("input", aplicarFiltros);

  // Cambio de estilo dinámico 1: Vista Cuadrícula / Vista Lista
  btnCambiarVista.addEventListener("click", () => {
    const esLista = listaProfesionales.classList.toggle("vista-lista");
    btnCambiarVista.textContent = esLista ? "Cambiar a vista tarjetas" : "Cambiar a vista lista";
  });

  // Cambio de estilo dinámico 2: Modo Claro / Modo Oscuro
  btnModoOscuro.addEventListener("click", () => {
    const oscuro = document.body.classList.toggle("modo-oscuro");
    btnModoOscuro.textContent = oscuro ? "Modo claro" : "Modo oscuro";
  });

  // Mostrar/ocultar datos de contacto en cada tarjeta
  botonesContacto.forEach((btn) => {
    btn.addEventListener("click", () => {
      const detalle = btn.nextElementSibling;
      const estaVisible = detalle.classList.toggle("visible");
      btn.textContent = estaVisible ? "Ocultar datos de contacto" : "Ver datos de contacto";
    });
  });
});
