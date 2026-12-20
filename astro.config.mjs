/*@ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Dominio definitivo de la web (se usa para el sitemap, las URL canónicas y las vistas previas al compartir).
  site: 'https://jotamartinezguitar.com',
  integrations: [sitemap()],
});
*/
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://teurdev.github.io',
  base: '/JMGuitar-Web',
});