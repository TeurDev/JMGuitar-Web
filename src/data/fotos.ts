/**
 * Fotos de la web.
 * - Los archivos están en src/assets/fotos. Astro los optimiza al compilar (tamaños y WebP),
 *   así que se suben en buena calidad.
 * - Galería, carrete e Instagram se editan en src/contenido/fotos.json, por nombre de archivo.
 * - Aquí solo se eligen las fotos de diseño (portada, foco, clases y contacto de cada estilo).
 */
import type { ImageMetadata } from 'astro';
import type { Estilo } from '../lib/estilos';
import datos from '../contenido/fotos.json';
import { validar, z, texto } from '../lib/validar';

export interface Foto {
  src: ImageMetadata;
  alt: string;
}

// Todas las imágenes de src/assets/fotos, por nombre de archivo
const archivos = import.meta.glob<ImageMetadata>('../assets/fotos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
});
const porNombre = new Map(Object.entries(archivos).map(([ruta, img]) => [ruta.split('/').pop()!, img]));

const existe = (archivo: string) => porNombre.has(archivo);
const noEncontrada = (archivo: string) =>
  `no hay ninguna foto "${archivo}" en src/assets/fotos (revisa el nombre, mayúsculas y extensión)`;

// --- fotos.json ---
const nombreArchivo = z.string().trim().refine(existe, { error: (p) => noEncontrada(String(p.input)) });

const esquema = z
  .object({
    categorias: z.array(z.object({ id: z.string().trim().min(1), nombre: z.string().trim().min(1) })).min(1),
    galeria: z.array(
      z.object({
        archivo: nombreArchivo,
        categoria: z.string().trim(),
        descripcion: texto.default(''),
        alt: texto.default(''),
      }),
    ),
    carrete: z.array(nombreArchivo).min(1),
    instagram: z.array(nombreArchivo).min(1),
  })
  .superRefine((d, ctx) => {
    const ids = d.categorias.map((c) => c.id);
    d.galeria.forEach((f, i) => {
      if (!ids.includes(f.categoria)) {
        ctx.addIssue({
          code: 'custom',
          path: ['galeria', i, 'categoria'],
          message: `la categoría "${f.categoria}" no está en "categorias" (${ids.join(', ')})`,
        });
      }
    });
  });

const contenido = validar(esquema, datos, 'fotos.json');

// Texto alternativo de cada archivo (para lectores de pantalla y Google)
const altPorArchivo = new Map(contenido.galeria.filter((f) => f.alt).map((f) => [f.archivo, f.alt]));
const ALT_GENERICO = 'Foto de Jota Martínez';

/** Busca una foto por nombre de archivo. */
export function foto(archivo: string, alt?: string): Foto {
  const src = porNombre.get(archivo);
  if (!src) throw new Error(`\n\n${noEncontrada(archivo)} (src/data/fotos.ts)\n`);
  return { src, alt: alt ?? altPorArchivo.get(archivo) ?? ALT_GENERICO };
}

// --- Fotos de diseño: cambian según el estilo elegido ---
export type PorEstilo = Record<Estilo, Foto>;

export const fotoHero: PorEstilo = { jazz: foto('directo-foco.jpg'), blues: foto('silueta-blanco.jpg'), rock: foto('estudio-apunta.jpg') };
export const fotoFoco: PorEstilo = { jazz: foto('directo-lateral.jpg'), blues: foto('silueta-ancha.jpg'), rock: foto('estudio-moto-mira.jpg') };
export const fotoClases: PorEstilo = { jazz: foto('estudio-strat-2.jpg'), blues: foto('silueta-blanco.jpg'), rock: foto('estudio-strat.jpg') };
export const fotoContacto: PorEstilo = { jazz: foto('estudio-manos.jpg'), blues: foto('silueta-ancha-2.jpg'), rock: foto('estudio-chaqueta.jpg') };

/** Fotos sueltas de diseño (En directo y la sección de escenarios de la home). */
export const fotos = {
  directoLateral: foto('directo-lateral.jpg'),
  estudioStrat2: foto('estudio-strat-2.jpg'),
  escenario1: foto('escenario-1.jpg'),
  escenario2: foto('escenario-2.jpg'),
};

// --- Lo que viene de fotos.json ---
export const carreteHome: Foto[] = contenido.carrete.map((a) => foto(a));
export const tiraInstagram: Foto[] = contenido.instagram.map((a) => foto(a));

export type Categoria = string;
export const categorias = contenido.categorias;

export interface FotoGaleria extends Foto {
  categoria: Categoria;
  descripcion: string;
}

export const galeria: FotoGaleria[] = contenido.galeria.map((f) => ({
  ...foto(f.archivo, f.alt || f.descripcion || ALT_GENERICO),
  categoria: f.categoria,
  descripcion: f.descripcion,
}));
