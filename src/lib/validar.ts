/**
 * Comprueba que un archivo de src/contenido tiene la forma correcta.
 * Si algo está mal, la web no compila y el error dice qué archivo y qué campo hay que arreglar.
 */
import { z } from 'astro/zod';

z.config(z.locales.es());

export { z };

export function validar<T>(esquema: z.ZodType<T>, datos: unknown, archivo: string): T {
  const resultado = esquema.safeParse(datos);
  if (resultado.success) return resultado.data;

  const lineas = resultado.error.issues.map((problema) => {
    const ruta = problema.path.map((p) => (typeof p === 'number' ? `[${p + 1}]` : `.${String(p)}`)).join('').replace(/^\./, '');
    return `  · ${ruta || '(todo el archivo)'}: ${problema.message}`;
  });
  throw new Error(`\n\nHay un error en src/contenido/${archivo}:\n${lineas.join('\n')}\n(Los números entre corchetes cuentan desde 1.)\n`);
}

/** Texto que puede ir vacío. */
export const texto = z.string().trim();

/** Enlace https o vacío. */
const errorEnlace = 'pon un enlace completo (que empiece por https://) o déjalo vacío ("")';
export const enlace = z.union([z.literal(''), z.url({ protocol: /^https?$/, error: errorEnlace })], { error: errorEnlace });
