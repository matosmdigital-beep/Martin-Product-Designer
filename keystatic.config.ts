import { collection, config, fields, singleton } from '@keystatic/core';

/**
 * Configuración del panel de contenido (/keystatic, solo en `npm run dev`).
 * Keystatic escribe archivos en el repo; Astro los lee con las colecciones de
 * `src/content.config.ts`. Si cambias un campo aquí, actualiza también ese esquema.
 *
 * Las imágenes se guardan en `src/assets/…` y se referencian con rutas relativas
 * para que el componente <Image /> de Astro las optimice en el build.
 */

const texto = (label: string, description?: string) =>
  fields.text({ label, ...(description && { description }) });

const obligatorio = (label: string, description?: string) =>
  fields.text({ label, ...(description && { description }), validation: { isRequired: true } });

const parrafo = (label: string, description?: string) =>
  fields.text({ label, ...(description && { description }), multiline: true });

const listaDeTextos = (label: string, itemLabel: string, description?: string) =>
  fields.array(fields.text({ label: itemLabel }), {
    label,
    ...(description && { description }),
    itemLabel: (props) => props.value || itemLabel,
  });

const metricas = (description?: string) =>
  fields.array(
    fields.object({
      valor: obligatorio('Cifra', 'Corta: «13 → 1», «87,5 %», «✓».'),
      etiqueta: obligatorio('Qué mide', 'Si es una meta sin medir, dilo: «(meta)».'),
    }),
    {
      label: 'Métricas',
      ...(description && { description }),
      itemLabel: (props) => `${props.fields.valor.value} · ${props.fields.etiqueta.value}`,
    },
  );

export default config({
  storage: { kind: 'local' },
  locale: 'es-ES',
  ui: {
    brand: { name: 'Portafolio · Martín Ulloa' },
    navigation: {
      Proyectos: ['proyectos'],
      Páginas: ['inicio', 'sobreMi'],
      Datos: ['perfil'],
    },
  },
  collections: {
    proyectos: collection({
      label: 'Proyectos',
      slugField: 'titulo',
      path: 'src/content/proyectos/*',
      format: { contentField: 'cuerpo' },
      columns: ['titulo', 'grupo', 'orden', 'publicado'],
      schema: {
        titulo: fields.slug({
          name: { label: 'Título', validation: { isRequired: true } },
          slug: {
            label: 'Slug',
            description: 'Parte final de la URL: /proyectos/este-slug',
          },
        }),
        publicado: fields.checkbox({
          label: 'Publicado',
          description:
            'Sin marcar, no aparece en la web. Ojo: el archivo sí se ve en GitHub, que es público.',
          defaultValue: true,
        }),
        grupo: fields.select({
          label: 'Dónde aparece',
          options: [
            { label: 'Trabajo seleccionado (tarjeta)', value: 'caso' },
            { label: 'Otros proyectos (fila de lista)', value: 'otro' },
          ],
          defaultValue: 'caso',
        }),
        orden: fields.integer({
          label: 'Orden',
          description: 'Número menor = aparece antes.',
          defaultValue: 0,
          validation: { isRequired: true },
        }),
        meta: obligatorio(
          'Línea corta de la tarjeta o fila',
          'Por ejemplo: «Fondos mutuos · Perú · Web · 2023».',
        ),
        resultado: parrafo(
          'Resultado en una frase',
          'Se muestra en la tarjeta y en «Siguiente caso».',
        ),
        metaCaso: obligatorio(
          'Línea sobre el título del caso',
          'Por ejemplo: «Fintech · Credicorp Capital Colombia · Web · 2023».',
        ),
        bajada: fields.text({
          label: 'Bajada',
          description: 'La frase bajo el título. También es la descripción para buscadores.',
          multiline: true,
          validation: { isRequired: true },
        }),
        portada: fields.image({
          label: 'Imagen de portada',
          description: 'Recomendado: 2560 × 1440 px. Sin imagen se muestra un recuadro vacío.',
          directory: 'src/assets/proyectos',
          publicPath: '../../assets/proyectos/',
        }),
        portadaAlt: texto(
          'Texto alternativo de la portada',
          'Describe la imagen para personas que usan lector de pantalla.',
        ),
        ficha: fields.object(
          {
            rol: obligatorio('Mi rol'),
            equipo: obligatorio('Equipo'),
            plataforma: obligatorio('Plataforma'),
            anio: fields.integer({
              label: 'Año',
              validation: { isRequired: true, min: 2000, max: 2100 },
            }),
          },
          { label: 'Ficha', layout: [6, 6, 6, 6] },
        ),
        resumen: fields.object(
          {
            problema: parrafo('El problema'),
            trabajo: parrafo('Mi trabajo'),
            resultado: parrafo('Resultado'),
          },
          { label: 'Resumen' },
        ),
        impacto: fields.object(
          {
            antetitulo: texto('Antetítulo', 'Por ejemplo: «Impacto».'),
            titulo: texto('Título de la sección', 'Por ejemplo: «Resultados para el negocio».'),
            metricas: metricas(),
            nota: parrafo('Nota bajo las métricas'),
          },
          { label: 'Impacto' },
        ),
        decisiones: fields.array(
          fields.object({
            titulo: obligatorio('Decisión'),
            texto: parrafo('Explicación'),
            enlace: fields.relationship({
              label: 'Enlace a otro proyecto (opcional)',
              description: 'Añade «Ver la mejora» al final de la decisión.',
              collection: 'proyectos',
            }),
          }),
          { label: 'Decisiones clave', itemLabel: (props) => props.fields.titulo.value },
        ),
        habilidades: listaDeTextos('Habilidades demostradas', 'Habilidad'),
        cta: fields.object(
          {
            titulo: texto('Título', 'Por ejemplo: «¿Quieres ver el proceso completo?».'),
            texto: parrafo('Texto'),
          },
          { label: 'Cierre del caso' },
        ),
        enlaceNotion: fields.url({
          label: 'Caso completo en Notion',
          description: 'Enlace público. Nunca enlaces archivos de Figma de una empresa.',
        }),
        enlacePrototipo: fields.url({
          label: 'Prototipo propio (opcional)',
          description: 'Solo prototipos tuyos y sin datos de empresas.',
        }),
        casoPrincipal: fields.relationship({
          label: 'Parte de otro caso (opcional)',
          description: 'El botón principal lleva a ese caso en lugar de a Notion.',
          collection: 'proyectos',
        }),
        siguiente: fields.relationship({
          label: 'Siguiente caso (opcional)',
          description: 'Vacío: el siguiente por orden.',
          collection: 'proyectos',
        }),
        cuerpo: fields.markdoc({
          label: 'Texto adicional (opcional)',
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
    inicio: singleton({
      label: 'Inicio',
      path: 'src/content/inicio',
      format: 'yaml',
      schema: {
        hero: fields.object(
          {
            estado: texto('Aviso sobre el titular'),
            titular: obligatorio('Titular'),
            datos: listaDeTextos('Franja de datos', 'Dato'),
            foto: fields.image({
              label: 'Foto de fondo',
              description: 'Horizontal (unos 1600 × 950 px o más). Se muestra en blanco y negro y oscurecida.',
              directory: 'src/assets/inicio',
              publicPath: '../assets/inicio/',
            }),
            fotoCredito: texto('Crédito de la foto', 'Aparece al final del inicio. Vacío si la foto es tuya.'),
          },
          { label: 'Portada' },
        ),
        pruebaSocial: fields.object(
          {
            titulo: texto('Título'),
            empresas: listaDeTextos('Empresas', 'Empresa'),
            metricas: metricas(),
          },
          { label: 'Prueba social' },
        ),
        trabajo: fields.object(
          {
            meta: texto('Resumen de los casos'),
            notaNda: texto('Nota sobre confidencialidad'),
          },
          { label: 'Trabajo seleccionado' },
        ),
        pasos: fields.array(
          fields.object({
            titulo: obligatorio('Título'),
            descripcion: parrafo('Descripción'),
            icono: fields.select({
              label: 'Icono',
              options: [
                { label: 'Investigación (lupa con persona)', value: 'search-user' },
                { label: 'Prototipo (pantallas y cursor)', value: 'prototype' },
                { label: 'Sistema de diseño (bloques)', value: 'blocks' },
                { label: 'Datos (gráfica y ojo)', value: 'insights' },
              ],
              defaultValue: 'search-user',
            }),
          }),
          { label: 'Cómo trabajo', itemLabel: (props) => props.fields.titulo.value },
        ),
        ia: fields.object(
          {
            subtitulo: texto('Frase destacada'),
            intro: parrafo('Introducción'),
            fases: fields.array(
              fields.object({
                fase: obligatorio('Fase'),
                yo: parrafo('Yo, como Product Designer'),
                ia: parrafo('La IA, como copiloto'),
              }),
              { label: 'Fases', itemLabel: (props) => props.fields.fase.value },
            ),
            ejemploTitulo: texto('Título del ejemplo'),
            ejemploTexto: parrafo('Texto del ejemplo'),
          },
          { label: 'Cómo trabajo con IA' },
        ),
        sobreMi: fields.object(
          { titulo: texto('Saludo'), texto: parrafo('Texto') },
          { label: 'Adelanto de «Sobre mí»' },
        ),
        contacto: fields.object({ titulo: texto('Titular') }, { label: 'Contacto' }),
      },
    }),
    sobreMi: singleton({
      label: 'Sobre mí',
      path: 'src/content/sobre-mi',
      format: 'yaml',
      schema: {
        titulo: obligatorio('Saludo', 'La presentación larga está en Perfil → Presentación.'),
        datos: fields.array(
          fields.object({ etiqueta: obligatorio('Etiqueta'), valor: obligatorio('Valor') }),
          {
            label: 'Datos rápidos',
            itemLabel: (props) => `${props.fields.etiqueta.value}: ${props.fields.valor.value}`,
          },
        ),
        experiencia: fields.array(
          fields.object({
            empresa: obligatorio('Empresa'),
            cargo: obligatorio('Cargo'),
            periodo: texto('Periodo'),
            descripcion: parrafo('Qué hiciste'),
          }),
          { label: 'Experiencia', itemLabel: (props) => props.fields.empresa.value },
        ),
        aportes: fields.array(
          fields.object({ titulo: obligatorio('Título'), texto: parrafo('Texto') }),
          { label: 'Lo que aporto', itemLabel: (props) => props.fields.titulo.value },
        ),
        recomendaciones: fields.array(
          fields.object({
            cita: parrafo('Cita', 'Sin comillas: las pone la web.'),
            autor: obligatorio('Quién la escribe'),
            detalle: texto('Cargo y relación'),
          }),
          { label: 'Recomendaciones', itemLabel: (props) => props.fields.autor.value },
        ),
        enlaceRecomendaciones: fields.url({ label: 'Ver todas las recomendaciones' }),
        herramientas: listaDeTextos('Herramientas', 'Herramienta'),
        metodos: listaDeTextos('Métodos', 'Método'),
        formacion: fields.array(
          fields.object({
            titulo: obligatorio('Título'),
            institucion: texto('Institución'),
            periodo: texto('Año o periodo'),
          }),
          { label: 'Formación', itemLabel: (props) => props.fields.titulo.value },
        ),
        escritos: fields.array(
          fields.object({
            titulo: obligatorio('Título'),
            subtitulo: texto('Subtítulo'),
            url: fields.url({ label: 'Enlace', validation: { isRequired: true } }),
            enInicio: fields.checkbox({
              label: 'Mostrar también en «Otros proyectos y escritos» del inicio',
              defaultValue: false,
            }),
          }),
          { label: 'Escritos', itemLabel: (props) => props.fields.titulo.value },
        ),
      },
    }),
    perfil: singleton({
      label: 'Perfil y contacto',
      path: 'src/content/perfil',
      format: 'yaml',
      schema: {
        nombre: obligatorio('Nombre'),
        bio: fields.text({
          label: 'Presentación',
          multiline: true,
          validation: { isRequired: true },
        }),
        foto: fields.image({
          label: 'Foto',
          directory: 'src/assets/perfil',
          publicPath: '../assets/perfil/',
        }),
        fotoAlt: texto('Texto alternativo de la foto'),
        email: obligatorio('Email'),
        linkedin: fields.url({ label: 'LinkedIn' }),
        medium: fields.url({ label: 'Medium' }),
        whatsapp: fields.url({
          label: 'WhatsApp',
          description: 'Enlace completo: https://wa.me/ y tu número con el indicativo, sin «+».',
        }),
        cv: fields.file({
          label: 'CV (PDF)',
          description: 'Cualquiera podrá descargarlo, con los datos de contacto que tenga dentro.',
          directory: 'public/cv',
          publicPath: '/cv/',
        }),
      },
    }),
  },
});
