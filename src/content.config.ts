import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Esquemas de contenido. Reflejan los campos de `keystatic.config.ts`:
 * si cambias uno, cambia el otro.
 * `image()` convierte las rutas relativas en imágenes que Astro optimiza en el build.
 */

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/proyectos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      resumen: z.string(),
      cliente: z.string(),
      anio: z.number().int(),
      rol: z.string(),
      sector: z.string(),
      etiquetas: z.array(z.string()).default([]),
      portada: image(),
      portadaAlt: z.string(),
      destacado: z.boolean().default(false),
      orden: z.number().int().default(0),
    }),
});

const perfil = defineCollection({
  loader: glob({ pattern: 'perfil.yaml', base: './src/content' }),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      titular: z.string(),
      bio: z.string(),
      foto: image().nullish(),
      fotoAlt: z.string().nullish(),
      email: z.string(),
      linkedin: z.string().nullish(),
      cv: z.string().nullish(),
    }),
});

export const collections = { proyectos, perfil };
