// Utilidades compartidas por los tests E2E (ISS-070, ISS-073, ISS-074).
// El servidor E2E usa un contenido fixture con dos libros de tres secciones:
//   01-fundamentos: 1-principios-solid, 2-acoplamiento-y-cohesion,
//                   3-manejo-de-errores
//   02-lenguajes:   1-tipado-estatico-y-dinamico,
//                   2-programacion-orientada-a-objetos,
//                   3-paradigmas-funcionales

export const CREDENCIALES = Object.freeze({
  usuario: 'admin',
  contrasena: 'clave-segura-123',
});

export const LIBROS_E2E = Object.freeze(['01-fundamentos', '02-lenguajes']);

export const SECCIONES = Object.freeze({
  '01-fundamentos': [
    '1-principios-solid',
    '2-acoplamiento-y-cohesion',
    '3-manejo-de-errores',
  ],
  '02-lenguajes': [
    '1-tipado-estatico-y-dinamico',
    '2-programacion-orientada-a-objetos',
    '3-paradigmas-funcionales',
  ],
});

/**
 * Deja el progreso y los resaltados del editor sin datos antes de cada test.
 * Usa un contexto de peticiones propio (independiente de las cookies de la
 * página) para que el test empiece siempre como visitante.
 * @param {import('@playwright/test').APIRequestContext} request
 */
export async function limpiarDatos(request) {
  const login = await request.post('/api/auth/login', {
    data: {
      username: CREDENCIALES.usuario,
      password: CREDENCIALES.contrasena,
    },
  });
  if (!login.ok()) {
    throw new Error(
      `No se pudo iniciar sesión para limpiar datos: HTTP ${login.status()}`,
    );
  }

  for (const bookId of LIBROS_E2E) {
    const progreso = await request.get(`/api/progress?book=${bookId}`);
    if (progreso.ok()) {
      const datos = await progreso.json();
      for (const sectionId of datos.readSectionIds ?? []) {
        await request.fetch('/api/progress', {
          method: 'DELETE',
          data: { bookId, sectionId },
        });
      }
    }

    const remarques = await request.get(`/api/highlights?book=${bookId}`);
    if (remarques.ok()) {
      const datos = await remarques.json();
      for (const remarque of datos.highlights ?? []) {
        await request.fetch(`/api/highlights/${remarque.id}`, {
          method: 'DELETE',
        });
      }
    }
  }

  await request.post('/api/auth/logout');
}

/**
 * Inicia sesión como editor a través del diálogo de la interfaz.
 * @param {import('@playwright/test').Page} page
 */
export async function iniciarSesionUI(page) {
  await page.locator('[data-accion="sesion"]').first().click();
  const dialogo = page.locator('#dialogo-login');
  await dialogo.waitFor({ state: 'visible' });
  await page.locator('#campo-usuario').fill(CREDENCIALES.usuario);
  await page.locator('#campo-contrasena').fill(CREDENCIALES.contrasena);
  await dialogo.locator('button[type="submit"]').click();
  await page.locator('body[data-modo="editor"]').waitFor();
  await dialogo.waitFor({ state: 'hidden' });
}

/**
 * Inicia sesión en el lector y espera a que terminen de cargar los remarques
 * del libro (evita carreras entre la carga inicial y el primer resaltado).
 * @param {import('@playwright/test').Page} page
 * @param {string} [libro]
 */
export async function iniciarSesionEditorEnLector(
  page,
  libro = '01-fundamentos',
) {
  const respuestaRemarques = page.waitForResponse(
    (respuesta) =>
      respuesta.request().method() === 'GET' &&
      respuesta.url().includes(`/api/highlights?book=${libro}`),
  );
  await iniciarSesionUI(page);
  await respuestaRemarques;
}

/**
 * Cierra la sesión de editor desde el botón de sesión.
 * @param {import('@playwright/test').Page} page
 */
export async function cerrarSesionUI(page) {
  await page.locator('[data-accion="sesion"]').first().click();
  await page.locator('body[data-modo="visitante"]').waitFor();
}

/**
 * Abre la portada y espera a que la estantería esté renderizada.
 * @param {import('@playwright/test').Page} page
 */
export async function irALaPortada(page) {
  await page.goto('/');
  await page.locator('#rejilla-libros').waitFor({ state: 'visible' });
  await page.locator('#estado-carga').waitFor({ state: 'hidden' });
}

/**
 * Abre un libro en el lector y espera a que termine la carga y el progreso.
 * @param {import('@playwright/test').Page} page
 * @param {string} [libro]
 */
export async function abrirLibro(page, libro = '01-fundamentos') {
  await page.goto(`/leer?libro=${encodeURIComponent(libro)}`);
  await page.locator('#contenido[aria-busy="false"]').waitFor();
  await page.locator('section.seccion').first().waitFor({ state: 'visible' });
}

/**
 * Coordenadas de la primera y la última línea de un rango de texto dentro de
 * un elemento, para arrastrar el ratón o situar un toque.
 * @param {import('@playwright/test').Page} page
 * @param {string} selector
 * @param {string} texto
 * @param {{ centro?: boolean }} [opciones]
 */
async function coordenadasDeTexto(page, selector, texto, opciones = {}) {
  const coords = await page.evaluate(
    ({ selector, texto, centro }) => {
      const raiz = document.querySelector(selector);
      if (!raiz) return null;
      const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
      let nodo;
      while ((nodo = caminante.nextNode())) {
        const indice = nodo.nodeValue.indexOf(texto);
        if (indice === -1) continue;
        const rango = document.createRange();
        rango.setStart(nodo, indice);
        rango.setEnd(nodo, indice + texto.length);
        const rects = Array.from(rango.getClientRects()).filter(
          (rect) => rect.width > 0 && rect.height > 0,
        );
        if (!rects.length) return null;
        const primero = rects[0];
        const ultimo = rects[rects.length - 1];
        if (centro) {
          return {
            x: ultimo.left + ultimo.width / 2,
            y: ultimo.top + ultimo.height / 2,
          };
        }
        return {
          x1: primero.left + 1,
          y1: primero.top + primero.height / 2,
          x2: ultimo.right - 1,
          y2: ultimo.top + ultimo.height / 2,
        };
      }
      return null;
    },
    {
      selector,
      texto,
      centro: Boolean(opciones.centro),
    },
  );
  if (!coords) {
    throw new Error(`No se encontró «${texto}» dentro de ${selector}.`);
  }
  return coords;
}

/**
 * Selecciona una frase arrastrando el ratón (flujo de escritorio).
 * @param {import('@playwright/test').Page} page
 * @param {string} slug Sección donde está el texto.
 * @param {string} texto Frase exacta a seleccionar.
 */
export async function seleccionarConMouse(page, slug, texto) {
  const selector = `section[data-slug="${slug}"] .seccion__cuerpo`;
  const cuerpo = page.locator(selector);
  await cuerpo.scrollIntoViewIfNeeded();
  const coords = await coordenadasDeTexto(page, selector, texto);
  await page.mouse.move(coords.x1, coords.y1);
  await page.mouse.down();
  await page.mouse.move(coords.x2, coords.y2, { steps: 10 });
  await page.mouse.up();
}

/**
 * Mantiene pulsada una palabra con eventos táctiles reales vía CDP
 * (funciona con y sin emulación táctil del contexto).
 * @param {import('@playwright/test').Page} page
 * @param {string} slug Sección donde está el texto.
 * @param {string} texto Palabra a pulsar.
 */
export async function pulsacionLargaTactil(page, slug, texto) {
  const selector = `section[data-slug="${slug}"] .seccion__cuerpo`;
  const cuerpo = page.locator(selector);
  await cuerpo.scrollIntoViewIfNeeded();
  const { x, y } = await coordenadasDeTexto(page, selector, texto, {
    centro: true,
  });
  const cliente = await page.context().newCDPSession(page);
  try {
    await cliente.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 1,
    });
    await cliente.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    });
    await page.waitForTimeout(450);
    await cliente.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  } finally {
    await cliente.detach().catch(() => {});
  }
}

/**
 * Espera a que el menú de resaltado esté visible y pulsa un color.
 * @param {import('@playwright/test').Page} page
 * @param {'yellow' | 'green'} color
 */
export async function elegirColorDeRemarque(page, color) {
  const menu = page.locator('#menu-remarque');
  await menu.waitFor({ state: 'visible' });
  await menu.locator(`[data-color="${color}"]`).click();
  await menu.waitFor({ state: 'hidden' });
}
