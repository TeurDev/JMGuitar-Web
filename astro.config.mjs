// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Dirección pública de la web: se usa para el sitemap, las URL canónicas y la imagen al compartir.
  site: 'https://teurdev.github.io',
  // Subcarpeta de GitHub Pages (el nombre del repositorio).
  // Con dominio propio: pon el dominio en `site` (p. ej. 'https://jotamartinezguitar.com') y borra `base`.
  base: '/JMGuitar-Web',
  integrations: [sitemap()],
});
