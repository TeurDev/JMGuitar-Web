/**
 * Patrocinadores del pie: se editan en src/contenido/patrocinadores.json.
 * Quitar un patrocinador = borrar su bloque { ... } de la lista. Añadir uno = copiar un bloque y cambiarlo.
 * - "web": su página. Si está vacía, el enlace lleva a su Instagram.
 * - "logo": logo grande, para ordenador. "logoMovil": versión pequeña (icono) para el móvil.
 *   Son nombres de archivo de src/assets/patrocinadores (SVG o PNG transparente).
 *   Si falta uno, se usa el otro; si faltan los dos, sale el nombre escrito.
 *   Siempre se pintan del color del estilo activo.
 * - "broma": la línea pequeña de debajo. Si se deja vacía (""), no sale.
 * - Si "lista" se deja vacía ([]), el bloque entero desaparece.
 */
import datos from '../contenido/patrocinadores.json';
import { validar, z, texto, enlace } from '../lib/validar';

// URL de cada logo, por nombre de archivo
const archivos = import.meta.glob<string>('../assets/patrocinadores/*.{svg,png,webp,avif,SVG,PNG,WEBP,AVIF}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const logoPorNombre = new Map(Object.entries(archivos).map(([ruta, u]) => [ruta.split('/').pop()!, u]));

const archivoLogo = z
  .string()
  .trim()
  .default('')
  .refine((l) => !l || logoPorNombre.has(l), {
    error: (p) => `no hay ningún logo "${String(p.input)}" en src/assets/patrocinadores (revisa el nombre y la extensión)`,
  });

const esquema = z.object({
  titulo: texto,
  lista: z.array(
    z
      .object({
        nombre: z.string().trim().min(1, { error: 'falta el nombre del patrocinador' }),
        web: enlace.default(''),
        instagram: enlace.default(''),
        logo: archivoLogo,
        logoMovil: archivoLogo,
      })
      .refine((p) => p.web || p.instagram, { error: 'pon su web o su Instagram' }),
  ),
  broma: texto.default(''),
});

const contenido = validar(esquema, datos, 'patrocinadores.json');

const url = (archivo: string) => (archivo ? logoPorNombre.get(archivo) : undefined);

export const patrocinadores = {
  titulo: contenido.titulo,
  broma: contenido.broma,
  lista: contenido.lista.map((p) => {
    const grande = url(p.logo);
    const movil = url(p.logoMovil);
    return {
      nombre: p.nombre,
      enlace: p.web || p.instagram,
      // ordenador: el grande (o el pequeño si no hay grande); móvil: el pequeño (o el grande)
      logoGrande: grande ?? movil,
      logoMovil: movil ?? grande,
      // en el móvil, el icono pequeño va en una caja cuadrada
      movilEsIcono: Boolean(movil),
    };
  }),
};
