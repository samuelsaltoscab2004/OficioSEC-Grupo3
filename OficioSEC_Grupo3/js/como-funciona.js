document.addEventListener("DOMContentLoaded", () => {
  const botonesTab = document.querySelectorAll("#guia-tabs .tab-btn");
  const panelesGuia = document.querySelectorAll(".panel-guia");

  botonesTab.forEach((boton) => {
    boton.addEventListener("click", () => {
      const tabSeleccionado = boton.getAttribute("data-tab");

      botonesTab.forEach((btn) => {
        btn.setAttribute("aria-selected", btn === boton ? "true" : "false");
      });

      panelesGuia.forEach((panel) => {
        const panelId = panel.getAttribute("data-panel");
        if (panelId === tabSeleccionado) {
          panel.classList.remove("panel-oculto");
        } else {
          panel.classList.add("panel-oculto");
        }
      });
    });
  });
});