/** Los tres estilos de la web. Los colores y tipografías de cada uno están en src/styles/global.css. */
export const estilos = ['jazz', 'blues', 'rock'] as const;
export type Estilo = (typeof estilos)[number];
export const estiloPorDefecto: Estilo = 'jazz';

export const nombreEstilo: Record<Estilo, string> = { jazz: 'Jazz', blues: 'Blues', rock: 'Rock' };
