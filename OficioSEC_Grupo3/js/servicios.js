/* js/servicios.js — OficiosEC · Chancay Parraga Bryan Manuel
   Interactividad asignada: filtro por categoría + mostrar/ocultar detalles.
   Manipulación del DOM con addEventListener (sin librerías). */

// corre cuando el DOM ya está construido
document.addEventListener("DOMContentLoaded", function () {
  // ---- Filtro por categoría ----
  const botones = document.querySelectorAll("button[data-filtro]");
  const tarjetas = document.querySelectorAll("#contenedor-catalogo .tarjeta");
  const contador = document.getElementById("contarResultados");

  function filtrar(categoria) {
    let visibles = 0;
    tarjetas.forEach(function (tarjeta) {
      // data-categoria de cada tarjeta vs. categoría del botón
      const coincide =
        categoria === "todos" ||
        tarjeta.getAttribute("data-categoria") === categoria;
      if (coincide) {
        tarjeta.classList.remove("oculto");
        visibles++;
      } else {
        tarjeta.classList.add("oculto");
      }
    });
    // actualizo el contador en tiempo real
    contador.textContent =
      visibles + (visibles === 1 ? " servicio disponible" : " servicios disponibles");
  }

  // un listener por botón (delegado no necesario: son fijos)
  botones.forEach(function (boton) {
    boton.addEventListener("click", function () {
      // quito el resaltado al anterior y se lo pongo al actual
      botones.forEach(function (b) { b.classList.remove("seleccionado"); });
      boton.classList.add("seleccionado");
      filtrar(boton.getAttribute("data-filtro"));
    });
  });

  // ---- Mostrar / ocultar detalles por tarjeta ----
  tarjetas.forEach(function (tarjeta) {
    const botonDetalle = tarjeta.querySelector(".btn-detalle");
    const detalles = tarjeta.querySelector(".detalles");
    botonDetalle.addEventListener("click", function () {
      // toggle de la clase que abre los detalles (css/styles.css)
      const abierto = detalles.classList.toggle("abierto");
      botonDetalle.textContent = abierto ? "Ocultar detalles" : "Ver detalles";
    });
  });
});
