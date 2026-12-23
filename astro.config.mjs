// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Dirección pública de la web: se usa para el sitemap, las URL canónicas y la imagen al compartir.
  site: 'https://jotamartinez.es',
  // Sin `base`: con dominio propio la web va en la raíz.
  // Para volver a la dirección de GitHub (teurdev.github.io/JMGuitar-Web): site 'https://teurdev.github.io' y base '/JMGuitar-Web'.
  integrations: [sitemap()],
});
