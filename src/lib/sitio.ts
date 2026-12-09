/** Datos generales del sitio que no se editan desde Keystatic. */
export const SITIO = {
  /** El mismo de Keystatic → Perfil: aquí lo usan el SEO y las redes sociales. */
  nombre: 'Martín Ulloa',
  descripcion:
    'Portafolio de Martín Ulloa, Product Designer. Casos de estudio de producto digital, UX e interfaces.',
  idioma: 'es',
  locale: 'es_ES',
  imagenOg: '/og-default.png',
  cargo: 'Product Designer',
  ciudad: 'Medellín, CO',
} as const;

/** Nombre con el que se descarga el CV (el archivo se sube desde Keystatic). */
export const NOMBRE_CV = 'CV-Martin-Ulloa-27.pdf';

/** Enlaces del menú (Figma: Navbar). Contacto va aparte, como botón. */
export const NAVEGACION = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/proyectos/', etiqueta: 'Trabajo' },
  { href: '/sobre-mi/', etiqueta: 'Sobre mí' },
] as const;

export const CONTACTO = { href: '/contacto/', etiqueta: 'Contacto' } as const;

/** Opciones del campo "Tipo de proyecto" del formulario de contacto. */
export const TIPOS_DE_PROYECTO = [
  'Producto digital / App móvil',
  'Sitio web',
  'Sistema de diseño',
  'Consultoría / Auditoría UX',
  'Oferta laboral',
  'Otro',
] as const;
