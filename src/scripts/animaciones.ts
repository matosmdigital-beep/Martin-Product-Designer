/**
 * Animaciones que necesitan JavaScript: aparición al entrar en pantalla, cifras que cuentan, cortina del
 * wordmark en táctil, zoom de la foto de la portada y menú sólido al pasarla. El titular y la tira de pantallas se animan solo con CSS (pages/index.astro).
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
/** Lo que tarda (ms) una cifra en contar de cero a su valor. */
const DURACION_CONTEO = 1600;

const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
let desmontar: Array<() => void> = [];
/** La cortina de la portada sale una vez por visita: `sessionStorage` la recuerda mientras dure la pestaña. */
let cortinaVista = document.documentElement.dataset['cortina'] === 'vista';

function recordarCortina() {
  cortinaVista = true;
  try {
    sessionStorage.setItem('cortina-vista', 'si');
  } catch {
    // Sin almacenamiento (modo privado estricto) solo se recuerda hasta recargar.
  }
}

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

/**
 * Las cifras `[data-contar]` cuentan desde cero cuando entran en pantalla, conservando lo que las rodea
 * («+30», «87,5 %»). Un valor con más de un número se queda quieto. Los lectores de pantalla oyen
 * siempre el valor final.
 */
function contarCifras() {
  if (movimientoReducido.matches) return;

  for (const cifra of document.querySelectorAll<HTMLElement>('[data-contar]')) {
    const valor = cifra.textContent?.trim() ?? '';
    const partes = /^(\D*)(\d+(?:,\d+)?)(\D*)$/.exec(valor);
    if (!partes) continue;

    const [, antes = '', numero = '', despues = ''] = partes;
    const decimales = numero.split(',')[1]?.length ?? 0;

    const soltar = inView(
      cifra,
      () => {
        const real = document.createElement('span');
        real.className = 'solo-lectores';
        real.textContent = valor;
        const visible = document.createElement('span');
        visible.setAttribute('aria-hidden', 'true');
        const escribir = (n: number) => {
          visible.textContent = `${antes}${n.toFixed(decimales).replace('.', ',')}${despues}`;
        };
        escribir(0);
        cifra.replaceChildren(real, visible);

        // A mano: el `animate` de motion para números sueltos multiplicaba por cinco el peso del script.
        const meta = Number(numero.replace(',', '.'));
        let inicio: number | undefined;
        let cuadro = requestAnimationFrame(function avanzar(ahora) {
          inicio ??= ahora;
          const avance = Math.min((ahora - inicio) / DURACION_CONTEO, 1);
          escribir(meta * (1 - (1 - avance) ** 3)); // frena al llegar, como --ease-out
          if (avance < 1) cuadro = requestAnimationFrame(avanzar);
        });
        desmontar.push(() => cancelAnimationFrame(cuadro));
      },
      { margin: '0px 0px -10% 0px' },
    );
    desmontar.push(soltar);
  }
}

/** Sin cursor (táctil), la cortina del wordmark gigante pasa una vez cuando el logo ya casi se ve entero. */
function cortinaDelWordmark() {
  if (movimientoReducido.matches || !window.matchMedia('(hover: none)').matches) return;

  const logo = document.querySelector('[data-wordmark]');
  if (!logo) return;
  desmontar.push(
    inView(
      logo,
      () => {
        logo.setAttribute('data-wordmark', 'cortina');
      },
      { amount: 0.8 },
    ),
  );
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
  contarCifras();
  cortinaDelWordmark();
  const portada = document.querySelector<HTMLElement>('[data-portada]');
  if (portada) {
    recordarCortina();
    zoomDeLaPortada(portada);
    menuSobreLaPortada(portada);
  }
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', (evento) => {
  if (cortinaVista) evento.newDocument.documentElement.dataset['cortina'] = 'vista';
  for (const soltar of desmontar) soltar();
  desmontar = [];
});
