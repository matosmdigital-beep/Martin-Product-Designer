# Portafolio de Martín Ulloa (Product Designer)

Sitio estático con casos de estudio. Todo el contenido y la interfaz están en español.

## Stack
- **Astro 7** (`output: 'static'`, sin adaptador) con TypeScript estricto (`astro/tsconfigs/strictest`).
- **Tailwind CSS 4** vía `@tailwindcss/vite`. Los tokens están en `src/styles/tokens.css` y son el **único** lugar con colores, tipografías, espaciados, radios, sombras y anchos. Los colores por defecto de Tailwind están desactivados (`--color-*: initial`).
- **Inter** autoalojada con `@fontsource-variable/inter` (importada en `global.css` y precargada en `BaseLayout`). **motion** para las animaciones (`src/scripts/animaciones.ts`).
- **Keystatic** (`@keystatic/astro` 6 + `@keystatic/core`) en modo `storage: 'local'`. **Solo se carga con `astro dev`** gracias a la integración `keystaticSoloEnDev` de `astro.config.mjs`. El build no contiene `/keystatic` ni `/api/keystatic`.
- **Markdoc** (`@astrojs/markdoc`) para el cuerpo de los casos de estudio (`.mdoc`).
- **React** solo porque lo necesita el panel de Keystatic. Las islas interactivas pueden usarlo si hace falta.
- **Web3Forms** para el formulario de contacto (sin servidor propio).
- `@astrojs/sitemap`, `robots.txt` generado en `src/pages/robots.txt.ts`, transiciones con `<ClientRouter />`.
- Deploy: Vercel desde GitHub (`matosmdigital-beep/Martin-Product-Designer`), preset Astro, sin adaptador.

## Estructura
```
astro.config.mjs        integraciones; Keystatic solo en dev
keystatic.config.ts     campos del panel (colección "proyectos"; singletons "inicio", "sobreMi" y "perfil")
src/content.config.ts   esquemas de Astro: deben reflejar keystatic.config.ts
src/content/
  proyectos/*.mdoc      un archivo por caso; el nombre del archivo es el slug
  inicio.yaml           textos de la Home
  sobre-mi.yaml         experiencia, recomendaciones, formación, escritos…
  perfil.yaml           nombre, presentación, foto, contacto y CV
src/assets/
  proyectos/<slug>/     imágenes de cada caso (portada y cuerpo); se optimizan con astro:assets
  perfil/               foto de perfil
  inicio/hero/          foto horizontal de la portada de la Home
  logo/wordmark.svg     logo del header y del cierre de contacto, el de Figma 16:65 (fill="currentColor")
src/styles/tokens.css   tokens de diseño (único lugar)
src/styles/global.css   estilos base, .contenedor y .prosa
src/layouts/BaseLayout.astro   <head> con SEO, favicon, ClientRouter, skip link, header y footer
src/components/         un componente por cada uno de Figma, más Seo, ContactCTA y ContactForm
  Boton, Enlace, Etiqueta, Estado, Icono, Logo, Media
  Header (Navbar), Footer, ProjectCard, FilaLista, CopiarEmail
  Metrica, Paso, Callout, EncabezadoSeccion
  muestra/              solo para la página /componentes
src/scripts/contact-form.ts    validación y envío del formulario (mejora progresiva)
src/scripts/animaciones.ts     aparición al hacer scroll, zoom de la portada y menú sólido
src/lib/sitio.ts        nombre del sitio, navegación, tipos de proyecto del formulario
src/lib/contenido.ts    obtenerProyectos / obtenerCasos / obtenerOtros / siguienteDe /
                        obtenerFilas / obtenerInicio / obtenerSobreMi / obtenerPerfil
src/lib/iconos.ts       trazos SVG de los iconos de Figma
src/pages/              /, /proyectos, /proyectos/[slug], /sobre-mi, /contacto, /contacto/gracias, 404
                        y /componentes (muestra interna: noindex y fuera del sitemap)
public/                 favicon.svg/.ico, apple-touch-icon, icon-192/512, og-default.png, site.webmanifest
                        y cv/cv.pdf (se sube desde Keystatic → Perfil y contacto)
```

## Comandos
- `npm run dev`: servidor local en http://127.0.0.1:4321 y panel en http://127.0.0.1:4321/keystatic. Keystatic fuerza el host `127.0.0.1`. Si Astro lo deja en segundo plano: `npx astro dev stop`, `npx astro dev logs`.
- `npm run build`: `astro check` (tipos) y build estático en `dist/`.
- `npm run preview`: sirve `dist/`.
- Si tras cambiar los esquemas (o tras un `npm run build` con `dev` abierto) la web local muestra contenido viejo o vacío, reinicia: `npx astro dev stop` y `npm run dev`.

## Variables de entorno (`.env`, ver `.env.example`)
- `PUBLIC_WEB3FORMS_KEY`: clave de acceso de Web3Forms. Se inserta en el HTML en el build. Sin ella, el formulario se muestra, pero avisa de que no está activo y ofrece el email.
- `PUBLIC_SITE_URL`: URL pública sin barra final (sitemap, canónicas, Open Graph). Si falta, se usa `https://martin-product-designer.vercel.app`.

## Convenciones
- **Al añadir o cambiar un campo de contenido**, cambia a la vez `keystatic.config.ts` y `src/content.config.ts`.
- Imágenes de contenido: siempre en `src/assets/...` con rutas relativas (`../../assets/proyectos/<slug>/archivo.jpg`) para que pasen por `<Image />`. Nunca en `public/`.
- Estilos: utilidades de Tailwind generadas por los tokens (`bg-page`, `text-secondary`, `text-h2`, `mt-section`…). No escribas valores de color ni de espaciado sueltos: añade un token si falta. Tamaños de texto: solo los 14 estilos `text-*` de Figma.
- Color en CSS propio (`<style>`, `global.css`): usa `var(--tema-*)` para que siga al `data-tema` de la sección; nunca los primitivos (`--neutral-*`, `--cobalt-*`). `danger` y `focus` no están en Figma: se añadieron para que el error y el foco cumplan el contraste en oscuro.
- Componentes: úsalos antes de escribir HTML suelto. Las propiedades están en español (`tipo`, `tamano`, `estilo`, `tono`) y reflejan las variantes de Figma. Funcionan en claro y en oscuro (`data-tema`) sin cambios.
- Páginas: `BaseLayout` pone el Header y el Footer oscuros; `cabecera="transparente"` es para la Home (el header va sobre la foto) y `creditoPie` añade un crédito al pie. Casi todas cierran con `<ContactCTA />`.
- Accesibilidad: HTML semántico, un solo `h1` por página, labels visibles, errores con `aria-describedby` y `aria-invalid`, estados en `role="status"`, foco visible (token `focus`). Los bordes de los campos usan `border-field` (≥3:1); `border-default` es solo decorativo. Las listas sin viñetas llevan `role="list"`.
- Scripts del cliente: deben sobrevivir a las transiciones del ClientRouter sin inicializarse dos veces. Usa eventos delegados en `document` (Header, CopiarEmail) o inicializa en `astro:page-load` con una marca de "ya iniciado".
- En Astro, un salto de línea entre dos expresiones no deja espacio: escribe el texto en una sola cadena.
- El formulario debe funcionar sin JavaScript: POST nativo a Web3Forms con `redirect` a `/contacto/gracias/`.
- Commits pequeños con mensajes en español.

## Reglas de contenido (decisiones de Martín)
- El repositorio es público y algunos proyectos están bajo NDA: todo lo que se guarde aquí lo puede ver cualquiera, también los proyectos con «Publicado» desmarcado.
- De cada caso se enlaza el caso completo en Notion. **Nunca** archivos de Figma de empresas. La excepción es el prototipo propio de la app de ICETEX (campo «Prototipo propio»).
- Una meta sin resultado medido se presenta como «meta» u «objetivo», nunca como logro.
- «He diseñado para» muestra Credicorp Capital y One Click (no ICETEX: la app se hizo para One Click).
- El nombre público es **Martín Ulloa** (está en Keystatic → Perfil y en `SITIO.nombre`).
- El botón de CV descarga el PDF, no abre Notion.

## Estado
- Base técnica terminada y páginas con el diseño en alta.
- **El diseño en alta está especificado en `docs/diseno-alta.md`** (tokens, componentes, Home, plantilla de caso, contenido de los 5 casos, imágenes y animaciones). Úsalo como fuente para desarrollar y lee Figma solo para detalles puntuales: Martín paga las llamadas a Figma por uso.
- **`docs/` no se sube a GitHub** (decisión de Martín: el repositorio es público). Está en `.gitignore` y solo existe en la carpeta principal del proyecto: un worktree o un clon no la tienen. No la añadas con `git add -f` ni subas la referencia local `refs/respaldo/main-con-docs`.
- Fase 1 hecha (7 dic 2026): `tokens.css` tiene los tokens de Figma. El **tema oscuro se aplica por sección** con `data-tema="oscuro"`, que redefine las variables `--tema-*`. Inter está autoalojada con `@fontsource-variable/inter`, los 14 estilos de texto son utilidades `text-*` y `motion` ya está instalado. La estructura de la página de alta está guardada en `docs/figma/metadata-30-356.xml`, para no releer Figma.
- Fase 2 hecha (7 dic 2026): los componentes de Figma existen y se revisan en `/componentes`. El selector ES/EN está oculto (decisión de Martín).
- Plan de desarrollo, una sesión nueva por fase: 1 tokens y tipografía → 2 componentes → 3 contenido (Keystatic) → 4 páginas → 5 animaciones (`motion`) → 6 QA y publicación.
- Fase 3 hecha (7 dic 2026): el contenido real está en `src/content/` y se edita desde `/keystatic`. Es la **fuente de verdad** de los textos (se actualizó desde Figma). Hay 4 casos («Trabajo seleccionado»), 2 en «Otros proyectos» (App ICETEX y Aprobación en lote) y el Panel de notificaciones oculto.
- Fase 4 hecha (7 dic 2026): Inicio, caso de estudio y «Sobre mí» siguen Figma en escritorio y móvil. «Trabajo», contacto, gracias y 404 no tienen pantalla en Figma: se armaron con las mismas secciones. El botón dice «Descargar CV (PDF)» (en Figma, «Ver CV completo») porque descarga el PDF.
- La tira de pantallas de la Home es una marquesina en CSS; sus casos están fijos en `FRANJA` (`src/pages/index.astro`). Se detiene al pasar el cursor y, en táctil, al tocarla; el botón «Pausar animación» solo se ve al enfocarlo con teclado (WCAG 2.2.2; pedido de Martín, 8 dic 2026: no volver a mostrarlo).
- Fase 5 hecha (7 dic 2026): animaciones de la especificación. `src/scripts/animaciones.ts` (motion): aparición de los bloques con `data-aparece`, zoom de la foto (`data-portada`) y menú sólido al pasarla. Titular palabra por palabra y marquesina (pausa con el cursor) son CSS. Los tiempos están en `tokens.css`. Sin JavaScript o con movimiento reducido todo se ve completo y quieto.
- La portada abre con una cortina azul (`bg-accent`) que se corre y deja salir los textos (pedido de Martín, 7 dic 2026). Es CSS propio: el ejemplo de referencia de Motion es de pago (Motion+) y no se usa. Sale **una vez por visita** (por pestaña, con `sessionStorage`; decisión de Martín): para volver a verla, abre una pestaña nueva.
- El wordmark gigante de `ContactCTA` hace la cortina azul enmascarada en las letras **solo al pasar el cursor** (pedido de Martín: nada al cargar). Es CSS (`mask` + `background-size`). En táctil, donde no hay cursor, la cortina pasa entera una vez en cada página al llegar con scroll (`cortinaDelWordmark`; 8 dic 2026).
- El menú empieza con «Inicio» (pedido de Martín, ya en Figma); solo se marca como actual en la Home.
- Sobre la portada, el menú tiene el fondo oscuro al 80 % (`velo-menu`) para no fundirse con la cortina azul (pedido de Martín, 8 dic 2026; igual en Figma).
- El menú acompaña el scroll en todas las páginas (pedido de Martín, 8 dic 2026: así no hacen falta botones de «volver arriba»). En la Home es `fixed` y se vuelve sólido al pasar la portada (`data-solido`); en el resto, `sticky`.
- Las cifras de la prueba social cuentan desde cero al entrar en pantalla (`<Metrica contar />`, pedido de Martín); las de los casos se quedan quietas.
- «Cómo trabajo» es una línea de tiempo con iconos (`Paso`, vertical hasta `lg`). El icono de cada paso se elige en Keystatic → Inicio → Cómo trabajo.
- Para que un bloque nuevo aparezca al entrar en pantalla, ponle `data-aparece` (en el contenedor, no en la sección con fondo, y sin anidar).
- El logo, los iconos de `public/` y `og-default.png` usan el acento de Figma (rombo inclinado), no la flecha de cursor de los archivos de `../Logo Martín Product Designer`.
- El retrato (`src/assets/perfil/foto.jpg`) es el de Figma: blanco y negro (ya aplicado en el archivo) y 4:5, como en «Sobre mí». Para el cuadrado de la Home sirve el mismo con `object-bottom`.
- Al pasar el cursor por una tarjeta de caso, además de la sombra y el título en azul, un borde de 4 px con degradado entre los dos azules recorre **solo la portada**, pegado a ella, en 0,8 s (`ProjectCard`, pedido de Martín, 8 dic 2026). En táctil no sale; con movimiento reducido aparece de golpe.
- La foto del hero es la de ejemplo de Figma (Faizur Rehman en Unsplash), con el crédito en el pie de la Home. Se cambia en Keystatic → Inicio → Portada (foto y crédito).
- Fase 6 (7 dic 2026): QA hecho. `npm run build` sin errores; páginas, enlaces internos, SEO, teclado, contraste, movimiento reducido y formulario (con el envío simulado) comprobados en el navegador. El build borra de `dist/` las imágenes que ninguna página usa (`sinImagenesSobrantes` en `astro.config.mjs`), para no publicar las de proyectos ocultos.
- El sitio con el diseño en alta está publicado desde el 7 dic 2026.
- Publicar es subir `main` a GitHub (Vercel despliega solo) y solo se hace cuando Martín lo confirma. Para comprobar el despliegue: `gh api repos/matosmdigital-beep/Martin-Product-Designer/commits/main/status`.
- Pendiente de Martín: su propia foto horizontal para el hero, añadir `PUBLIC_WEB3FORMS_KEY` en Vercel (el 7 dic 2026 el formulario publicado salía inactivo) y actualizar el PDF del CV.
- La lista completa de pendientes, con los privados, está en `docs/pendientes-qa.md` (solo local).
- `../artefactos` y `../Logo Martín Product Designer` son material de referencia fuera del repo: no modificarlos.
