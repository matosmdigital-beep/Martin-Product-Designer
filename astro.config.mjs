// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import markdoc from '@astrojs/markdoc';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import tailwindcss from '@tailwindcss/vite';

const { PUBLIC_SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

/**
 * Keystatic solo existe en `astro dev`.
 * Su integración inyecta rutas de servidor (/keystatic y /api/keystatic) que no deben
 * llegar a la web publicada. Al envolverla así, `astro build` genera un sitio 100 %
 * estático, sin adaptador y sin el panel.
 * @returns {import('astro').AstroIntegration}
 */
function keystaticSoloEnDev() {
  const integracion = keystatic();
  return {
    name: 'keystatic-solo-en-dev',
    hooks: {
      'astro:config:setup': (params) => {
        if (params.command !== 'dev') return;
        const setup = integracion.hooks['astro:config:setup'];
        if (setup) return setup(params);
      },
    },
  };
}

export default defineConfig({
  site: PUBLIC_SITE_URL || 'https://martin-product-designer.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    markdoc(),
    sitemap({
      filter: (page) => !page.includes('/contacto/gracias') && !page.includes('/componentes'),
    }),
    keystaticSoloEnDev(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
