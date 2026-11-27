import { collection, config, fields, singleton } from '@keystatic/core';

/**
 * Configuración del panel de contenido (/keystatic, solo en `npm run dev`).
 * Keystatic escribe archivos en el repo; Astro los lee con las colecciones de
 * `src/content.config.ts`. Si cambias un campo aquí, actualiza también ese esquema.
 *
 * Las imágenes se guardan en `src/assets/…` y se referencian con rutas relativas
 * para que el componente <Image /> de Astro las optimice en el build.
 */
export default config({
  storage: { kind: 'local' },
  locale: 'es-ES',
  ui: {
    brand: { name: 'Portafolio · Martín García' },
    navigation: {
      Contenido: ['proyectos', 'perfil'],
    },
  },
  collections: {
    proyectos: collection({
      label: 'Proyectos',
      slugField: 'titulo',
      path: 'src/content/proyectos/*',
      format: { contentField: 'cuerpo' },
      entryLayout: 'content',
      columns: ['titulo', 'anio', 'destacado'],
      schema: {
        titulo: fields.slug({
          name: { label: 'Título', validation: { isRequired: true } },
          slug: {
            label: 'Slug',
            description: 'Parte final de la URL: /proyectos/este-slug',
          },
        }),
        resumen: fields.text({
          label: 'Resumen corto',
          description: 'Una o dos frases. Se usa en las tarjetas y como meta description.',
          multiline: true,
          validation: { isRequired: true, length: { max: 200 } },
        }),
        cliente: fields.text({ label: 'Cliente', validation: { isRequired: true } }),
        anio: fields.integer({
          label: 'Año',
          validation: { isRequired: true, min: 2000, max: 2100 },
        }),
        rol: fields.text({ label: 'Mi rol', validation: { isRequired: true } }),
        sector: fields.text({ label: 'Sector', validation: { isRequired: true } }),
        etiquetas: fields.array(fields.text({ label: 'Etiqueta' }), {
          label: 'Etiquetas',
          itemLabel: (props) => props.value || 'Etiqueta',
        }),
        portada: fields.image({
          label: 'Imagen de portada',
          description: 'Recomendado: 1600 × 1000 px.',
          directory: 'src/assets/proyectos',
          publicPath: '../../assets/proyectos/',
          validation: { isRequired: true },
        }),
        portadaAlt: fields.text({
          label: 'Texto alternativo de la portada',
          description: 'Describe la imagen para personas que usan lector de pantalla.',
          validation: { isRequired: true },
        }),
        destacado: fields.checkbox({
          label: 'Destacado',
          description: 'Aparece en la página de inicio.',
          defaultValue: false,
        }),
        orden: fields.integer({
          label: 'Orden',
          description: 'Número menor = aparece antes.',
          defaultValue: 0,
          validation: { isRequired: true },
        }),
        cuerpo: fields.markdoc({
          label: 'Caso de estudio',
          options: {
            image: {
              directory: 'src/assets/proyectos',
              publicPath: '../../assets/proyectos/',
            },
          },
        }),
      },
    }),
  },
  singletons: {
    perfil: singleton({
      label: 'Perfil',
      path: 'src/content/perfil',
      format: 'yaml',
      schema: {
        nombre: fields.text({ label: 'Nombre', validation: { isRequired: true } }),
        titular: fields.text({
          label: 'Titular',
          description: 'Frase principal del inicio.',
          validation: { isRequired: true },
        }),
        bio: fields.text({
          label: 'Bio',
          multiline: true,
          validation: { isRequired: true },
        }),
        foto: fields.image({
          label: 'Foto',
          directory: 'src/assets/perfil',
          publicPath: '../assets/perfil/',
        }),
        fotoAlt: fields.text({ label: 'Texto alternativo de la foto' }),
        email: fields.text({ label: 'Email', validation: { isRequired: true } }),
        linkedin: fields.url({ label: 'LinkedIn' }),
        cv: fields.text({
          label: 'Enlace al CV',
          description:
            'URL pública del PDF (por ejemplo, Google Drive) o ruta de un archivo en /public, como /cv.pdf.',
        }),
      },
    }),
  },
});
