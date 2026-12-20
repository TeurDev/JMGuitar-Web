/**
 * Revela con una animación suave los elementos con la clase `revela` al entrar en pantalla.
 * Sin JavaScript se ven igual (la clase `js` del <html> activa la animación).
 */
const elementos = document.querySelectorAll<HTMLElement>('.revela');

if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  elementos.forEach((el) => observador.observe(el));
} else {
  elementos.forEach((el) => el.classList.add('visible'));
}
