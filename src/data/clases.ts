/**
 * Textos de la página de clases: se editan en src/contenido/clases.json.
 * Si "precios" se deja vacío ([]), la sección de precios desaparece.
 */
import datos from '../contenido/clases.json';
import { validar, z, texto } from '../lib/validar';

const lista = z.array(z.string().trim().min(1));

const esquema = z.object({
  temas: z.object({ jazz: lista, blues: lista, rock: lista }),
  formato: z.array(z.object({ etiqueta: z.string().trim().min(1), valor: texto })),
  precios: z.array(
    z.object({ nombre: z.string().trim().min(1), precio: texto, nota: texto, destacado: z.boolean().default(false) }),
  ),
  pasos: z.array(z.object({ titulo: z.string().trim().min(1), texto })),
  preguntas: z.array(z.object({ pregunta: z.string().trim().min(1), respuesta: texto })),
});

export const { temas, formato, precios, pasos, preguntas } = validar(esquema, datos, 'clases.json');
