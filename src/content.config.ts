import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Esquemas de contenido. Reflejan los campos de `keystatic.config.ts`:
 * si cambias uno, cambia el otro.
 * `image()` convierte las rutas relativas en imágenes que Astro optimiza en el build.
 * Keystatic omite del archivo los campos vacíos, por eso casi todo tiene valor por defecto.
 */

const texto = z.string().default('');
const textos = z.array(z.string()).default([]);
const metricas = z.array(z.object({ valor: z.string(), etiqueta: z.string() })).default([]);

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.mdoc', base: './src/content/proyectos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      publicado: z.boolean().default(true),
      grupo: z.enum(['caso', 'otro']).default('caso'),
      orden: z.number().int().default(0),
      meta: z.string(),
      resultado: texto,
      metaCaso: z.string(),
      bajada: z.string(),
      portada: image().nullish(),
      portadaAlt: texto,
      ficha: z.object({
        rol: z.string(),
        equipo: z.string(),
        plataforma: z.string(),
        anio: z.number().int(),
      }),
      resumen: z.object({ problema: texto, trabajo: texto, resultado: texto }).prefault({}),
      impacto: z.object({ antetitulo: texto, titulo: texto, metricas, nota: texto }).prefault({}),
      decisiones: z
        .array(z.object({ titulo: z.string(), texto, enlace: z.string().nullish() }))
        .default([]),
      habilidades: textos,
      cta: z.object({ titulo: texto, texto }).prefault({}),
      enlaceNotion: z.url().nullish(),
      enlacePrototipo: z.url().nullish(),
      casoPrincipal: z.string().nullish(),
      siguiente: z.string().nullish(),
    }),
});

const inicio = defineCollection({
  loader: glob({ pattern: 'inicio.yaml', base: './src/content' }),
  schema: ({ image }) => z.object({
    hero: z.object({
      estado: texto,
      titular: z.string(),
      datos: textos,
      foto: image().nullish(),
      fotoCredito: texto,
    }),
    pruebaSocial: z.object({ titulo: texto, empresas: textos, metricas }).prefault({}),
    trabajo: z.object({ meta: texto, notaNda: texto }).prefault({}),
    pasos: z
      .array(
        z.object({
          titulo: z.string(),
          descripcion: texto,
          icono: z.enum(['search-user', 'prototype', 'blocks', 'insights']).default('search-user'),
        }),
      )
      .default([]),
    ia: z
      .object({
        subtitulo: texto,
        intro: texto,
        fases: z.array(z.object({ fase: z.string(), yo: texto, ia: texto })).default([]),
        ejemploTitulo: texto,
        ejemploTexto: texto,
      })
      .prefault({}),
    sobreMi: z.object({ titulo: texto, texto }).prefault({}),
    contacto: z.object({ titulo: texto }).prefault({}),
  }),
});

const sobreMi = defineCollection({
  loader: glob({ pattern: 'sobre-mi.yaml', base: './src/content' }),
  schema: z.object({
    titulo: z.string(),
    datos: z.array(z.object({ etiqueta: z.string(), valor: z.string() })).default([]),
    experiencia: z
      .array(
        z.object({ empresa: z.string(), cargo: z.string(), periodo: texto, descripcion: texto }),
      )
      .default([]),
    aportes: z.array(z.object({ titulo: z.string(), texto })).default([]),
    recomendaciones: z.array(z.object({ cita: texto, autor: z.string(), detalle: texto })).default([]),
    enlaceRecomendaciones: z.url().nullish(),
    herramientas: textos,
    metodos: textos,
    formacion: z
      .array(z.object({ titulo: z.string(), institucion: texto, periodo: texto }))
      .default([]),
    escritos: z
      .array(
        z.object({
          titulo: z.string(),
          subtitulo: texto,
          url: z.url(),
          enInicio: z.boolean().default(false),
        }),
      )
      .default([]),
  }),
});

const perfil = defineCollection({
  loader: glob({ pattern: 'perfil.yaml', base: './src/content' }),
  schema: ({ image }) =>
    z.object({
      nombre: z.string(),
      bio: z.string(),
      foto: image().nullish(),
      fotoAlt: z.string().nullish(),
      email: z.string(),
      linkedin: z.url().nullish(),
      medium: z.url().nullish(),
      whatsapp: z.url().nullish(),
      cv: z.string().nullish(),
    }),
});

export const collections = { proyectos, inicio, sobreMi, perfil };
