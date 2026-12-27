/**
 * Agenda de bolos: se edita en src/contenido/bolos.json.
 * - "fecha" en formato AAAA-MM-DD. Los bolos que ya han pasado desaparecen solos al compilar la web.
 * - Sin fecha (""), el bolo sale con huecos ([DD], [Mes], [Año]) para ver cómo queda.
 * - "entradas": enlace a la venta de entradas. Si está vacío, el botón lleva a la página de contacto.
 * - "agotado": true cambia "Entradas" por "Agotado" (se puede quitar o poner false).
 */
import datos from '../contenido/bolos.json';
import { validar, z, texto, enlace } from '../lib/validar';

const fechaValida = (f: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) return true; // de eso ya avisa el formato
  const [a, m, d] = f.split('-').map(Number);
  const fecha = new Date(a, m - 1, d);
  return fecha.getFullYear() === a && fecha.getMonth() === m - 1 && fecha.getDate() === d;
};

const esquema = z.array(
  z.object({
    fecha: z
      .string()
      .trim()
      .regex(/^(\d{4}-\d{2}-\d{2})?$/, { error: 'la fecha va como AAAA-MM-DD, por ejemplo "2027-01-24"' })
      .refine(fechaValida, { error: 'esa fecha no existe en el calendario' }),
    sala: z.string().trim().min(1, { error: 'falta el nombre de la sala' }),
    ciudad: texto,
    detalle: texto.default(''),
    entradas: enlace.default(''),
    agotado: z.boolean({ error: 'agotado va como true o false, sin comillas' }).default(false),
  }),
);

export type Bolo = z.infer<typeof esquema>[number];

export const bolos: Bolo[] = validar(esquema, datos, 'bolos.json');

/** Fecha de hoy en España (AAAA-MM-DD), compile donde compile la web (GitHub usa la hora UTC). */
export function hoyEnEspana(ahora = new Date()): string {
  return ahora.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
}

/**
 * Próximos bolos: quita los pasados y los ordena por fecha (los que no tienen fecha, al final).
 * Un bolo se sigue viendo todo el día en que se toca y desaparece al día siguiente.
 */
export function proximosBolos(lista: Bolo[] = bolos, hoy = hoyEnEspana()): Bolo[] {
  return lista
    .filter((b) => !b.fecha || b.fecha >= hoy)
    .sort((a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999'));
}

const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** Día, mes y año para mostrar ("14", "feb", "2027"), o huecos si no hay fecha. */
export function fechaBolo(b: Bolo): { dia: string; mes: string; anio: string; corta: string } {
  if (!b.fecha) return { dia: '[DD]', mes: '[Mes]', anio: '[Año]', corta: '[Fecha]' };
  const [a, m, d] = b.fecha.split('-').map(Number);
  const mes = meses[m - 1];
  return { dia: String(d), mes, anio: String(a), corta: `${d} ${mes}` };
}

/** Parte una lista en grupos (para pasar los bolos de 4 en 4). */
export function enGrupos<T>(lista: T[], tamano: number): T[][] {
  const grupos: T[][] = [];
  for (let i = 0; i < lista.length; i += tamano) grupos.push(lista.slice(i, i + tamano));
  return grupos;
}
