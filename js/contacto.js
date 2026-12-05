document.addEventListener("DOMContentLoaded", () => {
  const botonesZona = document.querySelectorAll("#botones-sector button");
  const tarjetasSector = document.querySelectorAll("#lista-sectores .tarjeta-sector");
  const botonesCanal = document.querySelectorAll(".toggle-canal");

  // Filtrar tarjetas de cobertura por zona
  botonesZona.forEach((boton) => {
    boton.addEventListener("click", () => {
      const zonaSeleccionada = boton.dataset.zona;

      // Cambiar estilo del botón activo
      botonesZona.forEach((btn) => {
        btn.classList.remove("btn-acento");
      });
      boton.classList.add("btn-acento");

      // Mostrar u ocultar tarjetas según la zona
      tarjetasSector.forEach((tarjeta) => {
        const zonaTarjeta = tarjeta.dataset.zona;
        if (zonaSeleccionada === "todos" || zonaTarjeta === zonaSeleccionada) {
          tarjeta.classList.remove("oculto");
        } else {
          tarjeta.classList.add("oculto");
        }
      });
    });
  });

  // Mostrar u ocultar detalles de cada canal de contacto
  botonesCanal.forEach((boton) => {
    boton.addEventListener("click", () => {
      const idDetalle = boton.dataset.objetivo;
      const panelDetalle = document.getElementById(idDetalle);

      if (!panelDetalle) return;

      const estaOculto = panelDetalle.classList.contains("oculto");
      if (estaOculto) {
        panelDetalle.classList.remove("oculto");
        boton.textContent = "Ocultar información";
      } else {
        panelDetalle.classList.add("oculto");
        boton.textContent = "Ver información";
      }
    });
  });
});