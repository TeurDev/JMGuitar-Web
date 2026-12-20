/**
 * Tiras de fotos que se mueven solas, sin fin, y se pueden arrastrar (con el dedo o el ratón).
 *
 * Uso: un contenedor `.tira` con `data-velocidad` (píxeles por segundo; negativo = hacia la izquierda)
 * y dentro una `.pista` con las fotos repetidas dos veces. Si la pantalla es tan ancha que no basta,
 * el script añade más copias, así el bucle nunca se queda parado al final.
 * Con `data-pausa` la tira se detiene mientras el ratón está encima (útil si las fotos son enlaces).
 */
interface Tira {
  el: HTMLElement;
  pista: HTMLElement;
  originales: number;
  velocidad: number;
  pausaEncima: boolean;
  periodo: number;
  iniciada: boolean;
  pos: number;
  encima: boolean;
  pulsada: boolean;
  arrastre: { x: number; inicio: number; movido: boolean } | null;
  reanudar: number;
}

const reduceMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mide cuánto ocupa una copia del contenido y añade copias hasta cubrir la pantalla. */
function preparar(t: Tira) {
  const items = t.pista.children;
  const primero = items[0] as HTMLElement | undefined;
  const primeroCopia = items[t.originales] as HTMLElement | undefined;
  if (!primero || !primeroCopia) return;

  t.periodo = primeroCopia.offsetLeft - primero.offsetLeft;
  if (t.periodo <= 0) return;

  // Hace falta al menos una copia más que el ancho visible para dar la vuelta sin huecos
  while (t.el.scrollWidth < t.periodo + t.el.clientWidth + 1) {
    for (let i = 0; i < t.originales; i++) {
      const copia = items[i].cloneNode(true) as HTMLElement;
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('a, button').forEach((a) => a.setAttribute('tabindex', '-1'));
      copia.querySelectorAll('img').forEach((img) => (img.alt = ''));
      t.pista.appendChild(copia);
    }
  }
}

const tiras: Tira[] = [...document.querySelectorAll<HTMLElement>('.tira[data-velocidad]')].map((el) => {
  const pista = el.querySelector<HTMLElement>('.pista')!;
  const t: Tira = {
    el,
    pista,
    originales: pista.children.length / 2,
    velocidad: Number(el.dataset.velocidad) || 20,
    pausaEncima: el.hasAttribute('data-pausa'),
    periodo: 0,
    iniciada: false,
    pos: 0,
    encima: false,
    pulsada: false,
    arrastre: null,
    reanudar: 0,
  };

  const soltar = () => {
    t.pulsada = false;
    t.reanudar = performance.now() + 1500;
    // se limpia después del click para poder anular el click si hubo arrastre
    setTimeout(() => (t.arrastre = null), 0);
  };

  el.addEventListener('mouseenter', () => (t.encima = true));
  el.addEventListener('mouseleave', () => {
    t.encima = false;
    if (t.arrastre) soltar();
  });
  el.addEventListener('pointerdown', (e) => {
    t.pulsada = true;
    t.pos = el.scrollLeft;
    if (e.pointerType === 'mouse') t.arrastre = { x: e.clientX, inicio: el.scrollLeft, movido: false };
  });
  el.addEventListener('pointermove', (e) => {
    if (!t.arrastre || !t.pulsada) return;
    const dx = e.clientX - t.arrastre.x;
    if (Math.abs(dx) > 4) t.arrastre.movido = true;
    t.pos = t.arrastre.inicio - dx;
    el.scrollLeft = t.pos;
  });
  el.addEventListener('pointerup', soltar);
  el.addEventListener('pointercancel', soltar);
  el.addEventListener('touchend', soltar, { passive: true });
  // La rueda o el trackpad también la mueven; después, sigue sola
  el.addEventListener('wheel', () => (t.reanudar = performance.now() + 1500), { passive: true });
  // si se ha arrastrado, que no se abra el enlace al soltar
  el.addEventListener('click', (e) => t.arrastre?.movido && e.preventDefault(), true);
  el.addEventListener('dragstart', (e) => e.preventDefault());

  return t;
});

let anterior = 0;

function paso(ahora: number) {
  const dt = anterior ? Math.min((ahora - anterior) / 1000, 0.1) : 0;
  anterior = ahora;

  for (const t of tiras) {
    const { el } = t;
    if (!el.offsetParent) continue; // oculta (p. ej. solo en escritorio)
    if (!t.periodo) {
      preparar(t);
      if (!t.periodo) continue;
      // La primera vez empieza por el principio; tras cambiar el tamaño, sigue donde estaba
      t.pos = t.iniciada ? ((el.scrollLeft % t.periodo) + t.periodo) % t.periodo : t.velocidad < 0 ? t.periodo - 1 : 0;
      t.iniciada = true;
      el.scrollLeft = t.pos;
    }

    const sola = !reduceMovimiento && !t.pulsada && !(t.pausaEncima && t.encima) && ahora > t.reanudar;

    if (sola) {
      t.pos += t.velocidad * dt; // se guarda con decimales: así avanza aunque vaya muy despacio
    } else if (!t.arrastre) {
      t.pos = el.scrollLeft; // la está moviendo la persona (dedo, rueda o trackpad)
    }

    // Vuelta al principio sin que se note: las copias son idénticas
    let salto = 0;
    if (t.pos >= t.periodo) salto = -t.periodo;
    else if (t.pos < 0) salto = t.periodo;
    if (salto) {
      t.pos += salto;
      if (t.arrastre) t.arrastre.inicio += salto;
    }

    if (sola || salto) el.scrollLeft = t.pos;
  }
  requestAnimationFrame(paso);
}

if (tiras.length) {
  requestAnimationFrame(paso);
  // Si cambia el tamaño de la ventana, se vuelve a medir
  let espera = 0;
  window.addEventListener('resize', () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => tiras.forEach((t) => (t.periodo = 0)), 200);
  });
}
