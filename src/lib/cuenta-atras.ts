/** La cuenta atrás del próximo bolo sale cuando faltan estos días o menos. */
export const DIAS_CUENTA = 30;

const dia = (f: string) => {
  const [a, m, d] = f.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / 86_400_000;
};

/** Texto de la etiqueta según las fechas (AAAA-MM-DD). Vacío: no se enseña. */
export function textoCuenta(fecha: string, hoy: string): { texto: string; esHoy: boolean } {
  const faltan = fecha ? dia(fecha) - dia(hoy) : -1;
  if (faltan < 0 || faltan > DIAS_CUENTA) return { texto: '', esHoy: false };
  if (faltan === 0) return { texto: 'Esta noche', esHoy: true };
  return { texto: faltan === 1 ? 'Mañana' : `Quedan ${faltan} días`, esHoy: false };
}
