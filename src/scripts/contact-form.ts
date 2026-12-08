/**
 * Mejora progresiva del formulario de contacto.
 *
 * Sin JavaScript, el formulario se envía de forma nativa a Web3Forms (con la validación
 * del navegador) y Web3Forms redirige a /contacto/gracias/.
 * Con JavaScript, este script:
 *  - valida en el navegador y muestra el error junto a cada campo,
 *  - envía con fetch sin recargar la página,
 *  - anuncia los estados (enviando, enviado, error) en una región aria-live.
 */

const ENDPOINT = 'https://api.web3forms.com/submit';

type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const escapar = (texto: string) =>
  texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function mensajeDeError(campo: Campo): string {
  const v = campo.validity;
  if (v.valueMissing) return campo.dataset['mensajeRequerido'] ?? 'Completa este campo.';
  // `tooShort` solo se activa con texto escrito a mano (no con autocompletado ni valores
  // pegados por scripts), así que la longitud mínima se comprueba aquí explícitamente.
  const minimo = 'minLength' in campo ? campo.minLength : -1;
  if (v.tooShort || (minimo > 0 && campo.value.length < minimo)) {
    return campo.dataset['mensajeCorto'] ?? 'El texto es demasiado corto.';
  }
  if (v.valid) return '';
  if (v.typeMismatch) return campo.dataset['mensajeFormato'] ?? 'El formato no es válido.';
  if (v.tooLong) return 'El texto es demasiado largo.';
  return campo.validationMessage;
}

function idDelError(campo: Campo): string | undefined {
  return campo.getAttribute('aria-describedby')?.split(' ').find((id) => id.startsWith('error-'));
}

/** Pinta (o limpia) el error de un campo. Devuelve true si es válido. */
function validarCampo(campo: Campo): boolean {
  // Quita espacios al inicio y al final antes de validar texto.
  if (!(campo instanceof HTMLSelectElement) && campo.value.trim() !== campo.value) {
    campo.value = campo.value.trim();
  }
  const mensaje = mensajeDeError(campo);
  const id = idDelError(campo);
  const contenedor = id ? document.getElementById(id) : null;
  if (contenedor) contenedor.textContent = mensaje;
  if (mensaje) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
  return mensaje === '';
}

function mostrarEstado(
  region: HTMLElement,
  tipo: 'enviando' | 'exito' | 'error' | 'invalido',
  contenido: string,
) {
  const estilos: Record<typeof tipo, string> = {
    enviando: 'text-secondary',
    exito: 'border-success text-success bg-surface rounded-sm border-l-4 p-4',
    error: 'border-danger text-danger bg-surface rounded-sm border-l-4 p-4',
    invalido: 'text-danger',
  };
  region.className = `w-full ${estilos[tipo]}`;
  region.innerHTML = contenido;
}

function iniciar() {
  const form = document.querySelector<HTMLFormElement>('#formulario-contacto');
  if (!form || form.dataset['iniciado'] === 'si') return;
  form.dataset['iniciado'] = 'si';

  // A partir de aquí la validación la hacemos nosotros, con mensajes propios.
  form.noValidate = true;

  const region = form.querySelector<HTMLElement>('#estado-formulario');
  const boton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!region || !boton) return;

  const textoBoton = boton.textContent?.trim() || 'Enviar mensaje';
  const email = form.dataset['email'] ?? '';
  const enlaceEmail = `<a class="enlace" href="mailto:${escapar(email)}">${escapar(email)}</a>`;
  const campos = Array.from(form.querySelectorAll<Campo>('input[required], select[required], textarea[required]'));
  let intentoEnviar = false;

  // Tras el primer intento, el error se actualiza mientras la persona corrige.
  for (const campo of campos) {
    campo.addEventListener('blur', () => {
      if (intentoEnviar || campo.value !== '') validarCampo(campo);
    });
    campo.addEventListener('input', () => {
      if (campo.getAttribute('aria-invalid') === 'true') validarCampo(campo);
    });
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    intentoEnviar = true;

    const invalidos = campos.filter((campo) => !validarCampo(campo));
    if (invalidos.length > 0) {
      const n = invalidos.length;
      mostrarEstado(
        region,
        'invalido',
        n === 1 ? 'Revisa el campo marcado antes de enviar.' : `Revisa los ${n} campos marcados antes de enviar.`,
      );
      invalidos[0]?.focus();
      return;
    }

    if (form.dataset['configurado'] !== 'si') {
      mostrarEstado(
        region,
        'error',
        `El formulario todavía no está activo. Mientras tanto, escríbeme a ${enlaceEmail}.`,
      );
      return;
    }

    const datos = Object.fromEntries(new FormData(form));
    // `redirect` solo sirve para el envío sin JavaScript.
    delete datos['redirect'];

    boton.disabled = true;
    boton.textContent = boton.dataset['textoEnviando'] ?? 'Enviando…';
    form.setAttribute('aria-busy', 'true');
    mostrarEstado(region, 'enviando', 'Enviando tu mensaje…');

    try {
      const respuesta = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos),
      });
      const resultado = (await respuesta.json().catch(() => ({}))) as { success?: boolean };

      if (!respuesta.ok || !resultado.success) throw new Error(`Web3Forms respondió ${respuesta.status}`);

      form.reset();
      intentoEnviar = false;
      mostrarEstado(
        region,
        'exito',
        '<strong>¡Mensaje enviado!</strong> Gracias por escribirme; te responderé lo antes posible.',
      );
    } catch (error) {
      console.error(error);
      mostrarEstado(
        region,
        'error',
        `<strong>No se pudo enviar el mensaje.</strong> Revisa tu conexión e inténtalo de nuevo, o escríbeme a ${enlaceEmail}.`,
      );
    } finally {
      boton.disabled = false;
      boton.textContent = textoBoton;
      form.removeAttribute('aria-busy');
    }
  });
}

// Con las transiciones entre páginas, `astro:page-load` se dispara en cada navegación.
document.addEventListener('astro:page-load', iniciar);
