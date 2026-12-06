const preguntas = [...document.querySelectorAll('#preguntas button[aria-controls]')];

preguntas.forEach((pregunta) => {
  pregunta.addEventListener('click', () => {
    const abrir = pregunta.getAttribute('aria-expanded') === 'false';

    preguntas.forEach((boton) => {
      const expandido = boton === pregunta && abrir;
      boton.setAttribute('aria-expanded', String(expandido));
      document.getElementById(boton.getAttribute('aria-controls')).hidden = !expandido;
    });
  });
});
