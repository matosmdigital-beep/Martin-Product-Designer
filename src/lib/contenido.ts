import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

/** Los proyectos publicados, por `orden` ascendente y, a igualdad, por año descendente. */
export async function obtenerProyectos(): Promise<Proyecto[]> {
  const proyectos = await getCollection('proyectos', ({ data }) => data.publicado);
  return proyectos.sort(
    (a, b) => a.data.orden - b.data.orden || b.data.ficha.anio - a.data.ficha.anio,
  );
}

/** "Trabajo seleccionado": los que van como tarjeta. */
export async function obtenerCasos(): Promise<Proyecto[]> {
  return (await obtenerProyectos()).filter((p) => p.data.grupo === 'caso');
}

/** "Otros proyectos": los que van como fila de lista. */
export async function obtenerOtros(): Promise<Proyecto[]> {
  return (await obtenerProyectos()).filter((p) => p.data.grupo === 'otro');
}

/** El caso que sigue: el elegido en Keystatic o, si no hay, el siguiente de "Trabajo seleccionado". */
export function siguienteDe(proyecto: Proyecto, proyectos: Proyecto[]): Proyecto | undefined {
  const elegido = proyectos.find((p) => p.id === proyecto.data.siguiente);
  if (elegido) return elegido;
  const casos = proyectos.filter((p) => p.data.grupo === 'caso');
  const siguiente = casos[(casos.findIndex((p) => p.id === proyecto.id) + 1) % casos.length];
  return siguiente?.id === proyecto.id ? undefined : siguiente;
}

/** El singleton "perfil" editado desde Keystatic (src/content/perfil.yaml). */
export async function obtenerPerfil() {
  const perfil = await getEntry('perfil', 'perfil');
  if (!perfil) {
    throw new Error('Falta src/content/perfil.yaml. Créalo desde Keystatic → Perfil y contacto.');
  }
  return perfil.data;
}

/** El singleton "inicio" (src/content/inicio.yaml). */
export async function obtenerInicio() {
  const inicio = await getEntry('inicio', 'inicio');
  if (!inicio) throw new Error('Falta src/content/inicio.yaml. Créalo desde Keystatic → Inicio.');
  return inicio.data;
}

/** El singleton "sobreMi" (src/content/sobre-mi.yaml). */
export async function obtenerSobreMi() {
  const sobreMi = await getEntry('sobreMi', 'sobre-mi');
  if (!sobreMi) {
    throw new Error('Falta src/content/sobre-mi.yaml. Créalo desde Keystatic → Sobre mí.');
  }
  return sobreMi.data;
}

/** Filas de «Otros proyectos y escritos»: los otros proyectos y los escritos marcados para el inicio. */
export async function obtenerFilas() {
  const [otros, sobreMi] = await Promise.all([obtenerOtros(), obtenerSobreMi()]);
  return [
    ...otros.map((proyecto) => ({
      href: `/proyectos/${proyecto.id}/`,
      titulo: proyecto.data.titulo,
      subtitulo: proyecto.data.meta,
      externo: false,
    })),
    ...sobreMi.escritos
      .filter((escrito) => escrito.enInicio)
      .map(({ url, titulo, subtitulo }) => ({ href: url, titulo, subtitulo, externo: true })),
  ];
}
