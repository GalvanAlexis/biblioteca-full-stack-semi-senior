// Interfaz compartida de sesión: botón Entrar/Salir y diálogo de acceso de editor.

import {
  cerrarSesion,
  esEditor,
  iniciarSesion,
  inicializarSesion,
  usuarioEditor,
} from './auth.js';

let dialogo = null;
let alCambiarCallback = null;
let enlazado = false;
let inicializacionIniciada = false;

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
        El editor puede marcar secciones como leídas y resaltar texto en dos colores.
        Los visitantes leen el contenido y ven los porcentajes de progreso.
      </p>
      <label class="campo" for="campo-usuario">
        <span class="campo__etiqueta">Usuario</span>
        <input
          class="campo__control"
          id="campo-usuario"
          name="username"
          type="text"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          required
        >
      </label>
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
    </form>
  `;
  document.body.appendChild(contenedor);

  const formulario = contenedor.querySelector('form');
  const campoUsuario = contenedor.querySelector('#campo-usuario');
  const campoContrasena = contenedor.querySelector('#campo-contrasena');
  const error = contenedor.querySelector('.dialogo__error');
  const botonCancelar = contenedor.querySelector('[data-cerrar-dialogo]');

  botonCancelar.addEventListener('click', () => contenedor.close());

  contenedor.addEventListener('click', (evento) => {
    if (evento.target === contenedor) contenedor.close();
  });

  for (const campo of [campoUsuario, campoContrasena]) {
    campo.addEventListener('input', () => {
      error.hidden = true;
    });
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const botonEntrar = formulario.querySelector('button[type="submit"]');
    const username = campoUsuario.value.trim();
    const password = campoContrasena.value;
    if (!username) {
      error.textContent = 'Escribe el usuario de editor.';
      error.hidden = false;
      campoUsuario.focus();
      return;
    }
    if (!password) {
      error.textContent = 'Escribe la contraseña de editor.';
      error.hidden = false;
      campoContrasena.focus();
      return;
    }
    botonEntrar.disabled = true;
    botonEntrar.textContent = 'Comprobando…';
    const resultado = await iniciarSesion(username, password);
    botonEntrar.disabled = false;
    botonEntrar.textContent = 'Entrar';
    if (!resultado.ok) {
      error.textContent = resultado.mensaje;
      error.hidden = false;
      campoContrasena.select();
      return;
    }
    campoUsuario.value = '';
    campoContrasena.value = '';
    contenedor.close();
    pintarBotonesSesion();
    alCambiarCallback?.();
  });

  contenedor.addEventListener('close', () => {
    error.hidden = true;
    campoUsuario.value = '';
    campoContrasena.value = '';
  });

  return contenedor;
}

/**
 * Actualiza el texto y los atributos de los botones de sesión y el indicador de modo.
 */
export function pintarBotonesSesion() {
  const editor = esEditor();
  const nombre = usuarioEditor();
  document.body.dataset.modo = editor ? 'editor' : 'visitante';
  document.querySelectorAll('[data-accion="sesion"]').forEach((boton) => {
    boton.textContent = editor ? 'Salir' : 'Entrar';
    boton.setAttribute(
      'aria-label',
      editor
        ? `Cerrar sesión de editor${nombre ? ` (${nombre})` : ''}`
        : 'Entrar como editor',
    );
  });
}

async function alternarSesion() {
  if (esEditor()) {
    await cerrarSesion();
    pintarBotonesSesion();
    alCambiarCallback?.();
    return;
  }
  if (!dialogo) dialogo = construirDialogo();
  const campoUsuario = dialogo.querySelector('#campo-usuario');
  dialogo.showModal();
  campoUsuario.focus();
}

/**
 * Inicializa el diálogo de login y los botones [data-accion="sesion"].
 * Consulta /api/auth/me y, cuando responde, repinta y avisa con alCambiar.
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
      void alternarSesion();
    });
  }

  pintarBotonesSesion();

  if (!inicializacionIniciada) {
    inicializacionIniciada = true;
    void inicializarSesion().then(() => {
      pintarBotonesSesion();
      alCambiarCallback?.();
    });
  } else {
    alCambiarCallback?.();
  }
}
