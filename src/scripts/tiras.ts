/**
 * Tiras de fotos que se mueven solas, sin fin, y se pueden arrastrar (con el dedo, el ratón o el trackpad).
 *
 * Uso: un contenedor `.tira` con `data-velocidad` (píxeles por segundo; negativo = hacia la izquierda)
 * y dentro una `.pista` con las fotos repetidas dos veces. Si la pantalla es tan ancha que no basta,
 * el script añade más copias. Con `data-pausa` la tira se detiene mientras el ratón está encima.
 *
 * La tira se mueve con `transform`, no con el scroll del navegador: en iPhone, cambiar el scroll
 * mientras el dedo (o su inercia) lo está moviendo hace que se trabe al dar la vuelta.
 */
interface Tira {
  el: HTMLElement;
  pista: HTMLElement;
  originales: number;
  velocidad: number;
  pausaEncima: boolean;
  periodo: number;
  pos: number;
  /** Velocidad que le queda tras soltar el dedo (px/s). */
  inercia: number;
  encima: boolean;
  visible: boolean;
  gesto: { id: number; x: number; ultimaX: number; ultimoT: number; v: number; arrastra: boolean } | null;
  anularClick: boolean;
  reanudar: number;
}

const reduceMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const UMBRAL = 6; // px que hay que mover para que cuente como arrastre y no como toque

/** Mide cuánto ocupa una copia del contenido y añade copias hasta cubrir la pantalla. */
function preparar(t: Tira) {
  const items = t.pista.children;
  const primero = items[0] as HTMLElement | undefined;
  const primeroCopia = items[t.originales] as HTMLElement | undefined;
  if (!primero || !primeroCopia) return;

  t.periodo = primeroCopia.offsetLeft - primero.offsetLeft;
  if (t.periodo <= 0) return;

  while (t.pista.offsetWidth < t.periodo + t.el.clientWidth + 1) {
    for (let i = 0; i < t.originales; i++) {
      const copia = items[i].cloneNode(true) as HTMLElement;
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('a, button').forEach((a) => a.setAttribute('tabindex', '-1'));
      copia.querySelectorAll('img').forEach((img) => (img.alt = ''));
      t.pista.appendChild(copia);
    }
  }
}

function pintar(t: Tira) {
  // Siempre entre 0 y una copia completa: las copias son idénticas y la vuelta no se nota
  t.pos = ((t.pos % t.periodo) + t.periodo) % t.periodo;
  t.pista.style.transform = `translate3d(${-t.pos}px, 0, 0)`;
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
    pos: 0,
    inercia: 0,
    encima: false,
    visible: false,
    gesto: null,
    anularClick: false,
    reanudar: 0,
  };

  el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (t.encima = true));
  el.addEventListener('pointerleave', () => (t.encima = false));

  el.addEventListener('pointerdown', (e) => {
    if (t.gesto || e.button !== 0) return;
    t.inercia = 0;
    t.anularClick = false;
    t.gesto = { id: e.pointerId, x: e.clientX, ultimaX: e.clientX, ultimoT: e.timeStamp, v: 0, arrastra: false };
  });

  el.addEventListener('pointermove', (e) => {
    const g = t.gesto;
    if (!g || g.id !== e.pointerId) return;
    if (!g.arrastra) {
      if (Math.abs(e.clientX - g.x) < UMBRAL) return;
      g.arrastra = true;
      g.ultimaX = e.clientX;
      g.ultimoT = e.timeStamp;
      el.setPointerCapture(e.pointerId);
      el.classList.add('arrastrando');
      return;
    }
    const dx = e.clientX - g.ultimaX;
    const dt = Math.max(1, e.timeStamp - g.ultimoT);
    g.v = 0.7 * ((-dx / dt) * 1000) + 0.3 * g.v;
    g.ultimaX = e.clientX;
    g.ultimoT = e.timeStamp;
    t.pos -= dx;
  });

  const soltar = (e: PointerEvent) => {
    const g = t.gesto;
    if (!g || g.id !== e.pointerId) return;
    t.gesto = null;
    el.classList.remove('arrastrando');
    if (!g.arrastra) return;
    t.anularClick = true; // si se ha arrastrado, que no se abra el enlace al soltar
    setTimeout(() => (t.anularClick = false), 60);
    const quieto = e.timeStamp - g.ultimoT > 80;
    t.inercia = quieto || reduceMovimiento ? 0 : Math.max(-2600, Math.min(2600, g.v));
    t.reanudar = performance.now() + 900;
  };
  // En `window`: si se suelta fuera de la tira, también se entera
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);

  el.addEventListener('click', (e) => t.anularClick && e.preventDefault(), true);
  el.addEventListener('dragstart', (e) => e.preventDefault());

  // Trackpad: solo el gesto horizontal; el vertical sigue bajando la página
  el.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      t.inercia = 0;
      t.pos += e.deltaX;
      t.reanudar = performance.now() + 900;
    },
    { passive: false },
  );

  // Con el tabulador, la foto enfocada se trae a la vista
  el.addEventListener('focusin', (e) => {
    const item = (e.target as HTMLElement).closest('li');
    if (!item || !t.periodo || !(e.target as HTMLElement).matches(':focus-visible')) return;
    el.scrollLeft = 0;
    t.pos = item.offsetLeft - 20;
    t.reanudar = performance.now() + 4000;
  });

  return t;
});

let anterior = 0;
let enMarcha = false;

function paso(ahora: number) {
  const dt = anterior ? Math.min((ahora - anterior) / 1000, 0.05) : 0;
  anterior = ahora;
  let alguna = false;

  for (const t of tiras) {
    if (!t.visible) continue;
    alguna = true;
    if (!t.periodo) {
      preparar(t);
      if (!t.periodo) continue;
    }
    if (!t.gesto) {
      if (Math.abs(t.inercia) > 12) {
        t.pos += t.inercia * dt;
        t.inercia *= Math.exp(-dt * 3.2);
        t.reanudar = ahora + 350;
      } else if (!reduceMovimiento && !(t.pausaEncima && t.encima) && ahora > t.reanudar) {
        t.pos += t.velocidad * dt;
      }
    }
    pintar(t);
  }

  if (alguna) requestAnimationFrame(paso);
  else enMarcha = false;
}

function arrancar() {
  if (enMarcha) return;
  enMarcha = true;
  anterior = 0;
  requestAnimationFrame(paso);
}

if (tiras.length) {
  // Solo se mueven (y gastan batería) cuando están cerca de la pantalla
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const t = tiras.find((x) => x.el === e.target);
        if (!t) continue;
        t.visible = e.isIntersecting;
        if (t.visible) {
          // Todas las fotos de la tira a la vez: así no aparecen huecos al ir pasando
          t.pista.querySelectorAll('img').forEach((img) => (img.loading = 'eager'));
          arrancar();
        }
      }
    },
    { rootMargin: '300px 0px' },
  );
  tiras.forEach((t) => observador.observe(t.el));

  // Si cambia el ancho, se vuelve a medir (en el móvil, el alto cambia solo al esconderse la barra)
  let ancho = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === ancho) return;
    ancho = window.innerWidth;
    tiras.forEach((t) => (t.periodo = 0));
  });
}
