/**
 * Artistas, salas y festivales con los que ha tocado: se edita en src/contenido/trayectoria.json.
 * Salen en la cinta de la home y en "Ya ha sonado en" de En directo.
 */
import datos from '../contenido/trayectoria.json';
import { validar, z, texto } from '../lib/validar';

const esquema = z.array(z.object({ nombre: z.string().trim().min(1), detalle: texto }));

export type Hito = z.infer<typeof esquema>[number];

export const trayectoria: Hito[] = validar(esquema, datos, 'trayectoria.json');
