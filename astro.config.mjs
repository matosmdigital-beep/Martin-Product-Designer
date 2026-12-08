// @ts-check
import { readFile, readdir, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

/**
 * Astro copia a `dist/` las imágenes de todos los proyectos, también las de los que tienen
 * «Publicado» desmarcado. Esto borra las que ninguna página usa, para que no queden en la web.
 * @returns {import('astro').AstroIntegration}
 */
function sinImagenesSobrantes() {
  return {
    name: 'sin-imagenes-sobrantes',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const archivos = await readdir(raiz, { recursive: true });
        const textos = await Promise.all(
          archivos
            .filter((archivo) => /\.(html|css|js|json|xml|webmanifest)$/.test(archivo))
            .map((archivo) => readFile(join(raiz, archivo), 'utf8')),
        );
        const sobrantes = archivos.filter(
          (archivo) =>
            archivo.startsWith('_astro') &&
            /\.(png|jpe?g|webp|avif|gif|svg)$/.test(archivo) &&
            !textos.some((texto) => texto.includes(basename(archivo))),
        );
        await Promise.all(sobrantes.map((archivo) => rm(join(raiz, archivo))));
        logger.info(`${sobrantes.length} imágenes sin usar fuera de dist/`);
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
    sinImagenesSobrantes(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
