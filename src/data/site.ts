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
  // Datos del responsable de la web, para el aviso legal y la política de privacidad
  titular: z.object({
    nombre: texto,
    nif: z.string().trim().regex(/^([0-9A-Za-z]{9})?$/, { error: 'el NIF son 9 caracteres sin espacios ni guiones, por ejemplo "12345678Z"' }),
    domicilio: texto,
  }),
  redes: z.object({
    instagram: z.object({ usuario: texto, url: enlace }),
    youtube: enlace,
    tiktok: enlace,
  }),
  // Quién ha hecho la web (sale en el pie). Si falta alguno de los dos, no sale el sello
  creditos: z.object({ nombre: texto, url: enlace }),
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
  titular: general.titular,
  redes: general.redes,
  creditos: general.creditos,
};

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(texto?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/** El teléfono para leerlo: "34662569151" → "+34 662 569 151". */
export function telefonoLegible(numero = site.whatsapp): string {
  const espanol = numero.match(/^34(\d{3})(\d{3})(\d{3})$/);
  if (espanol) return `+34 ${espanol.slice(1).join(' ')}`;
  return numero && `+${numero}`;
}

/** Devuelve el valor o un hueco entre corchetes si aún no está. */
export const oHueco = (valor: string, hueco: string) => (valor ? valor : `[${hueco}]`);
