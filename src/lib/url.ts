/**
 * Enlaces internos que respetan la `base` de Astro.
 * Si la web se publica en una subcarpeta (p. ej. usuario.github.io/repo), basta con poner `base` en astro.config.mjs.
 */
export function url(ruta = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const limpia = ruta.replace(/^\//, '');
  return `${base}/${limpia}`;
}

export const rutas = {
  inicio: url(),
  directo: url('en-directo/'),
  galeria: url('galeria/'),
  clases: url('clases/'),
  contacto: url('contacto/'),
  avisoLegal: url('aviso-legal/'),
  privacidad: url('privacidad/'),
};
