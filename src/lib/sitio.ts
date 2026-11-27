/** Datos generales del sitio que no se editan desde Keystatic. */
export const SITIO = {
  nombre: 'Martín García',
  descripcion:
    'Portafolio de Martín García, Product Designer. Casos de estudio de producto digital, UX e interfaces.',
  idioma: 'es',
  locale: 'es_ES',
  imagenOg: '/og-default.png',
} as const;

export const NAVEGACION = [
  { href: '/proyectos/', etiqueta: 'Proyectos' },
  { href: '/sobre-mi/', etiqueta: 'Sobre mí' },
  { href: '/contacto/', etiqueta: 'Contacto' },
] as const;

/** Opciones del campo "Tipo de proyecto" del formulario de contacto. */
export const TIPOS_DE_PROYECTO = [
  'Producto digital / App móvil',
  'Sitio web',
  'Sistema de diseño',
  'Consultoría / Auditoría UX',
  'Oferta laboral',
  'Otro',
] as const;
