// Interfaz compartida de sesión: botón Entrar/Salir y diálogo de acceso de editor.

import { cerrarSesion, esEditor, iniciarSesion } from './auth.js';

let dialogo = null;
let alCambiarCallback = null;
let enlazado = false;

function construirDialogo() {
  const contenedor = document.createElement('dialog');
  contenedor.className = 'dialogo';
  contenedor.id = 'dialogo-login';
  contenedor.setAttribute('aria-labelledby', 'dialogo-login-titulo');
  contenedor.innerHTML = `
    <form class="dialogo__caja" novalidate>
      <p class="sobretitulo">Sesión de editor</p>
      <h2 class="dialogo__titulo" id="dialogo-login-titulo">Acceso de editor</h2>
      <p class="dialogo__texto">
        El editor puede marcar secciones como leídas y resaltar texto en tres colores.
        Los visitantes leen el contenido y ven los porcentajes de progreso.
      </p>
      <label class="campo" for="campo-contrasena">
        <span class="campo__etiqueta">Contraseña</span>
        <input
          class="campo__control"
          id="campo-contrasena"
          name="password"
          type="password"
          autocomplete="current-password"
          required
        >
      </label>
      <p class="dialogo__error" role="alert" hidden></p>
      <div class="dialogo__acciones">
        <button type="button" class="btn btn--secundario" data-cerrar-dialogo>Cancelar</button>
        <button type="submit" class="btn btn--primario">Entrar</button>
      </div>
      <p class="dialogo__nota">MVP: la sesión y el progreso se guardan solo en este dispositivo.</p>
    </form>
  `;
  document.body.appendChild(contenedor);

  const formulario = contenedor.querySelector('form');
  const campo = contenedor.querySelector('#campo-contrasena');
  const error = contenedor.querySelector('.dialogo__error');
  const botonCancelar = contenedor.querySelector('[data-cerrar-dialogo]');

  botonCancelar.addEventListener('click', () => contenedor.close());

  contenedor.addEventListener('click', (evento) => {
    if (evento.target === contenedor) contenedor.close();
  });

  campo.addEventListener('input', () => {
    error.hidden = true;
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const botonEntrar = formulario.querySelector('button[type="submit"]');
    const contrasena = campo.value;
    if (!contrasena) {
      error.textContent = 'Escribe la contraseña de editor.';
      error.hidden = false;
      campo.focus();
      return;
    }
    botonEntrar.disabled = true;
    botonEntrar.textContent = 'Comprobando…';
    const resultado = await iniciarSesion(contrasena);
    botonEntrar.disabled = false;
    botonEntrar.textContent = 'Entrar';
    if (!resultado.ok) {
      error.textContent = resultado.mensaje;
      error.hidden = false;
      campo.select();
      return;
    }
    campo.value = '';
    contenedor.close();
    pintarBotonesSesion();
    alCambiarCallback?.();
  });

  contenedor.addEventListener('close', () => {
    error.hidden = true;
    campo.value = '';
  });

  return contenedor;
}

/**
 * Actualiza el texto y los atributos de los botones de sesión y el indicador de modo.
 */
export function pintarBotonesSesion() {
  const editor = esEditor();
  document.body.dataset.modo = editor ? 'editor' : 'visitante';
  document.querySelectorAll('[data-accion="sesion"]').forEach((boton) => {
    boton.textContent = editor ? 'Salir' : 'Entrar';
    boton.setAttribute(
      'aria-label',
      editor ? 'Cerrar sesión de editor' : 'Entrar como editor',
    );
  });
}

/**
 * Inicializa el diálogo de login y los botones [data-accion="sesion"].
 * @param {{ alCambiar?: () => void }} [opciones]
 */
export function iniciarSesionUI(opciones = {}) {
  alCambiarCallback = opciones.alCambiar ?? null;
  if (!dialogo) dialogo = construirDialogo();

  if (!enlazado) {
    enlazado = true;
    document.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion="sesion"]');
      if (!boton) return;
      if (esEditor()) {
        cerrarSesion();
        pintarBotonesSesion();
        alCambiarCallback?.();
        return;
      }
      const campo = dialogo.querySelector('#campo-contrasena');
      dialogo.showModal();
      campo.focus();
    });
  }

  pintarBotonesSesion();
}
