/**
 * Datos generales de la web: se editan en src/contenido/general.json.
 * Lo que está vacío ("") se muestra como un hueco entre corchetes hasta que se rellene.
 */
import datos from '../contenido/general.json';
import { validar, z, texto, enlace } from '../lib/validar';

const esquema = z.object({
  nombre: z.string().min(1),
  oficio: texto,
  lema: texto,
  descripcion: texto,
  contacto: z.object({
    whatsapp: z.string().regex(/^(\d{8,15})?$/, {
      error: 'el WhatsApp va con prefijo de país, sin «+» ni espacios. Ejemplo: "34600000000"',
    }),
    email: z.union([z.literal(''), z.email()], { error: 'el email no es válido' }),
    ciudad: texto,
  }),
  redes: z.object({
    instagram: z.object({ usuario: texto, url: enlace }),
    youtube: enlace,
    tiktok: enlace,
  }),
});

const general = validar(esquema, datos, 'general.json');

export const site = {
  nombre: general.nombre,
  oficio: general.oficio,
  lema: general.lema,
  descripcion: general.descripcion,
  whatsapp: general.contacto.whatsapp,
  email: general.contacto.email,
  ciudad: general.contacto.ciudad,
  redes: general.redes,
};

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(texto?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/** Devuelve el valor o un hueco entre corchetes si aún no está. */
export const oHueco = (valor: string, hueco: string) => (valor ? valor : `[${hueco}]`);
