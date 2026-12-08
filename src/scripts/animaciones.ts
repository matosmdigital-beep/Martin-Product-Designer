/**
 * Animaciones que necesitan JavaScript: aparición al entrar en pantalla, zoom de la foto de la portada
 * y menú sólido al pasarla. El titular y la tira de pantallas se animan solo con CSS (pages/index.astro).
 *
 * Todo es mejora progresiva: sin JavaScript no se oculta nada, y con movimiento reducido no se anima.
 * Se inicia en cada `astro:page-load` y se desmonta antes de cambiar de página.
 */
import { inView, scroll } from 'motion';
import { animate } from 'motion/mini';

/** Ampliación de la foto de la portada cuando termina de salir de la pantalla. */
const ZOOM_PORTADA = 1.08;
/** Duración (s) y curva del menú sólido al entrar y salir: las de --duration-base y --ease-out. */
const MENU = { duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };

const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
let desmontar: Array<() => void> = [];

/**
 * Solo se ocultan los bloques `[data-aparece]` que están por debajo de la pantalla: lo que ya se ve no
 * parpadea ni retrasa la carga.
 */
function aparecerAlEntrar() {
  if (movimientoReducido.matches) return;

  const pendientes = [...document.querySelectorAll<HTMLElement>('[data-aparece]')].filter(
    (bloque) => bloque.getBoundingClientRect().top >= window.innerHeight,
  );
  if (pendientes.length === 0) return;

  const mostrar = (bloque: Element) => bloque.setAttribute('data-aparece', 'visible');
  for (const bloque of pendientes) bloque.setAttribute('data-aparece', 'oculto');
  desmontar.push(inView(pendientes, mostrar, { margin: '0px 0px -10% 0px' }));

  // Quien llega con el teclado a un bloque aún oculto no debe esperar al desplazamiento.
  const alEnfocar = (evento: FocusEvent) => {
    const bloque = evento.target instanceof Element && evento.target.closest('[data-aparece="oculto"]');
    if (bloque) mostrar(bloque);
  };
  document.addEventListener('focusin', alEnfocar);
  desmontar.push(() => document.removeEventListener('focusin', alEnfocar));
}

function zoomDeLaPortada(portada: HTMLElement) {
  const foto = portada.querySelector<HTMLElement>('[data-portada-foto]');
  if (!foto || movimientoReducido.matches) return;

  const zoom = animate(foto, { scale: [1, ZOOM_PORTADA] }, { ease: 'linear' });
  const soltar = scroll(zoom, { target: portada, offset: ['start start', 'end start'] });
  desmontar.push(() => {
    soltar();
    zoom.cancel();
  });
}

/** El menú va transparente encima de la portada; al pasarla se queda fijo arriba con fondo sólido. */
function menuSobreLaPortada(portada: HTMLElement) {
  const menu = document.querySelector<HTMLElement>('body > [data-navbar]');
  if (!menu) return;

  let fijo = false;
  let animacion: ReturnType<typeof animate> | undefined;

  const detener = () => {
    animacion?.cancel();
    animacion = undefined;
    menu.style.removeProperty('translate');
  };

  const cambiar = (pasada: boolean) => {
    if (pasada === fijo) return;
    fijo = pasada;
    detener();

    if (pasada) {
      menu.setAttribute('data-fijo', '');
      if (movimientoReducido.matches) return;
      animacion = animate(menu, { translate: ['0 -100%', '0 0'] }, MENU);
      void animacion.then(() => fijo && detener());
    } else if (movimientoReducido.matches) {
      menu.removeAttribute('data-fijo');
    } else {
      animacion = animate(menu, { translate: ['0 0', '0 -100%'] }, MENU);
      void animacion.then(() => {
        if (fijo) return;
        menu.removeAttribute('data-fijo');
        detener();
      });
    }
  };

  // «Pasada»: el borde inferior de la portada ya quedó por encima del alto del menú.
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (entrada) cambiar(!entrada.isIntersecting && entrada.boundingClientRect.top < 0);
    },
    { rootMargin: `-${menu.offsetHeight}px 0px 0px 0px` },
  );
  observador.observe(portada);

  desmontar.push(() => {
    observador.disconnect();
    detener();
  });
}

function iniciar() {
  // Cada navegación trae un <body> nuevo: la marca evita iniciar dos veces la misma página.
  if (document.body.dataset['animaciones']) return;
  document.body.dataset['animaciones'] = 'iniciadas';

  aparecerAlEntrar();
  const portada = document.querySelector<HTMLElement>('[data-portada]');
  if (portada) {
    zoomDeLaPortada(portada);
    menuSobreLaPortada(portada);
  }
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', () => {
  for (const soltar of desmontar) soltar();
  desmontar = [];
});
