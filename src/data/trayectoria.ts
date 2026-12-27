/**
 * Artistas, salas y festivales con los que ha tocado: se edita en src/contenido/trayectoria.json.
 * Salen en la cinta de la home y en "Ya ha sonado en" de En directo.
 * Con "oculto": true no sale en la web, pero se queda en el archivo para rellenarlo cuando haga falta.
 */
import datos from '../contenido/trayectoria.json';
import { validar, z, texto } from '../lib/validar';

const esquema = z.array(z.object({ nombre: z.string().trim().min(1), detalle: texto.default(''), oculto: z.boolean().default(false) }));

export type Hito = z.infer<typeof esquema>[number];

export const trayectoria: Hito[] = validar(esquema, datos, 'trayectoria.json').filter((h) => !h.oculto);
