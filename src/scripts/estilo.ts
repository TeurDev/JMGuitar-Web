/**
 * Cambio de estilo (jazz / blues / rock).
 * - Cualquier botón con `data-estilo-boton="rock"` cambia el estilo.
 * - Se guarda en localStorage y se aplica antes de pintar (ver el script en línea de Base.astro).
 * - Los elementos con `data-estilo-texto` muestran el nombre del estilo activo.
 * - Los enlaces con `data-whatsapp` rellenan "{estilo}" en su mensaje.
 */
import { estilos, estiloPorDefecto, type Estilo } from '../lib/estilos';

const root = document.documentElement;
const CLAVE = 'jm-estilo';
const reduceMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

const esEstilo = (v: unknown): v is Estilo => estilos.includes(v as Estilo);

export function estiloActual(): Estilo {
  const v = root.dataset.estilo;
  return esEstilo(v) ? v : estiloPorDefecto;
}

/** Logo de la pestaña. Se cambia el elemento entero: así todos los navegadores lo refrescan. */
function cambiarFavicon(estilo: Estilo) {
  const actual = document.getElementById('favicon') as HTMLLinkElement | null;
  if (!actual) return;
  const nuevo = actual.cloneNode() as HTMLLinkElement;
  nuevo.href = actual.href.replace(/favicon-\w+\.svg/, `favicon-${estilo}.svg`);
  if (nuevo.href !== actual.href) actual.replaceWith(nuevo);
}

function sincronizar(estilo: Estilo) {
  document.querySelectorAll<HTMLButtonElement>('[data-estilo-boton]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.estiloBoton === estilo));
  });
  document.querySelectorAll<HTMLElement>('[data-estilo-texto]').forEach((e) => {
    e.textContent = estilo;
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]').forEach((a) => {
    const plantilla = a.dataset.whatsapp ?? '';
    const numero = a.dataset.numero ?? '';
    const texto = plantilla.replaceAll('{estilo}', estilo);
    a.href = `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
  });
}

function aplicar(estilo: Estilo) {
  root.dataset.estilo = estilo;
  try {
    localStorage.setItem(CLAVE, estilo);
  } catch {
    /* sin almacenamiento: no pasa nada */
  }
  cambiarFavicon(estilo);
  sincronizar(estilo);
  document.dispatchEvent(new CustomEvent<Estilo>('estilo:cambio', { detail: estilo }));
}

document.addEventListener('click', (e) => {
  const boton = (e.target as Element | null)?.closest<HTMLButtonElement>('[data-estilo-boton]');
  const nuevo = boton?.dataset.estiloBoton;
  if (!boton || !esEstilo(nuevo) || nuevo === estiloActual()) return;

  const r = boton.getBoundingClientRect();
  root.style.setProperty('--barrido-x', `${r.left + r.width / 2}px`);
  root.style.setProperty('--barrido-y', `${r.top + r.height / 2}px`);

  if (!document.startViewTransition || reduceMovimiento) {
    aplicar(nuevo);
    return;
  }
  root.classList.add('cambiando-estilo');
  const transicion = document.startViewTransition(() => aplicar(nuevo));
  transicion.finished.finally(() => root.classList.remove('cambiando-estilo'));
});

sincronizar(estiloActual());
