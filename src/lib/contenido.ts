import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

/** Todos los proyectos, por `orden` ascendente y, a igualdad, por año descendente. */
export async function obtenerProyectos(): Promise<Proyecto[]> {
  const proyectos = await getCollection('proyectos');
  return proyectos.sort((a, b) => a.data.orden - b.data.orden || b.data.anio - a.data.anio);
}

export async function obtenerDestacados(): Promise<Proyecto[]> {
  return (await obtenerProyectos()).filter((p) => p.data.destacado);
}

/** El singleton "perfil" editado desde Keystatic (src/content/perfil.yaml). */
export async function obtenerPerfil() {
  const perfil = await getEntry('perfil', 'perfil');
  if (!perfil) {
    throw new Error('Falta src/content/perfil.yaml. Créalo desde Keystatic → Perfil.');
  }
  return perfil.data;
}
