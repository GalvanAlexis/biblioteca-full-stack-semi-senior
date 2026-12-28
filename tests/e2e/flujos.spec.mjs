// Flujos críticos de la biblioteca (ISS-070) en los proyectos mobile y desktop.
// Cada test parte de un almacén limpio gracias a limpiarDatos().

import { expect, test } from '@playwright/test';
import {
  abrirLibro,
  elegirColorDeRemarque,
  iniciarSesionEditorEnLector,
  iniciarSesionUI,
  irALaPortada,
  limpiarDatos,
  pulsacionLargaTactil,
  seleccionarConMouse,
} from './helpers.mjs';

test.beforeEach(async ({ request }) => {
  await limpiarDatos(request);
});

test.describe('ISS-070 · flujos críticos', () => {
  test('1. visitante: portada, libro y navegación por secciones sin controles de editor', async ({
    page,
  }) => {
    await irALaPortada(page);

    await expect(page.locator('#rejilla-libros .tarjeta-libro')).toHaveCount(
      18,
    );
    await expect(
      page.locator('#rejilla-libros a.tarjeta-libro--disponible'),
    ).toHaveCount(2);
    await expect(
      page.locator('#rejilla-libros .tarjeta-libro--proxima'),
    ).toHaveCount(16);
    await expect(page.locator('#pct-total')).toHaveText('0');
    await expect(page.locator('#barra-total')).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    await expect(page.locator('#detalle-total')).toHaveText(
      '0 de 6 secciones leídas · 2 de 18 libros disponibles',
    );
    await expect(page.locator('body')).toHaveAttribute(
      'data-modo',
      'visitante',
    );

    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#titulo-libro')).toHaveText(
      'Fundamentos de Ingeniería de Software',
    );
    await expect(page.locator('section.seccion')).toHaveCount(3);
    await expect(page.locator('#modo-lectura')).toContainText('Modo lectura');

    // El visitante no ve controles de remarque ni de marcar secciones.
    await expect(page.locator('#menu-remarque')).toBeHidden();
    await expect(page.locator('.solo-editor').first()).toBeHidden();
    await expect(page.locator('mark.remarque')).toHaveCount(0);
    await expect(page.locator('#contenido mark')).toHaveCount(0);

    // Navega secciones con el botón inferior.
    await page.locator('#btn-siguiente').click();
    await expect(page).toHaveURL(/#2-acoplamiento-y-cohesion$/);
    await expect(
      page.locator('section[data-slug="2-acoplamiento-y-cohesion"] h2'),
    ).toBeInViewport();

    await page.locator('#btn-siguiente').click();
    await expect(page).toHaveURL(/#3-manejo-de-errores$/);
    await expect(
      page.locator('section[data-slug="3-manejo-de-errores"] h2'),
    ).toBeInViewport();
    await expect(page.locator('#btn-siguiente')).toBeDisabled();
    await expect(page.locator('#btn-siguiente')).toHaveText('Fin del libro');
  });

  test('2. login: credenciales inválidas muestran error genérico y las válidas activan el modo editor', async ({
    page,
  }) => {
    await abrirLibro(page);
    await page.locator('[data-accion="sesion"]').first().click();
    const dialogo = page.locator('#dialogo-login');
    await expect(dialogo).toBeVisible();

    await page.locator('#campo-usuario').fill('admin');
    await page.locator('#campo-contrasena').fill('contrasena-incorrecta');
    await dialogo.locator('button[type="submit"]').click();
    await expect(dialogo.locator('.dialogo__error')).toBeVisible();
    await expect(dialogo.locator('.dialogo__error')).toHaveText(
      'Credenciales inválidas. Comprueba usuario y contraseña.',
    );
    await expect(page.locator('body')).toHaveAttribute(
      'data-modo',
      'visitante',
    );
    await expect(dialogo).toBeVisible();

    // Con credenciales válidas se activa el modo editor y se cierra el diálogo.
    const respuestaRemarques = page.waitForResponse(
      (respuesta) =>
        respuesta.request().method() === 'GET' &&
        respuesta.url().includes('/api/highlights?book=01-fundamentos'),
    );
    await page.locator('#campo-contrasena').fill('clave-segura-123');
    await dialogo.locator('button[type="submit"]').click();
    await respuestaRemarques;
    await expect(page.locator('body')).toHaveAttribute('data-modo', 'editor');
    await expect(dialogo).toBeHidden();
    await expect(page.locator('[data-accion="sesion"]')).toHaveAttribute(
      'aria-label',
      'Cerrar sesión de editor (admin)',
    );
    await expect(page.locator('#modo-lectura')).toContainText('Modo editor');
    await expect(
      page.locator('.seccion__pie [data-marcar="1-principios-solid"]'),
    ).toBeVisible();

    // Cerrar sesión devuelve la interfaz a modo visitante.
    await page.locator('[data-accion="sesion"]').click();
    await expect(page.locator('body')).toHaveAttribute(
      'data-modo',
      'visitante',
    );
    await expect(page.locator('.solo-editor').first()).toBeHidden();
  });

  test('3. editor marca una sección como leída, sube el porcentaje y persiste al recargar', async ({
    page,
  }) => {
    await abrirLibro(page);
    await iniciarSesionEditorEnLector(page);
    await expect(page.locator('#pct-libro')).toHaveText('0');

    const boton = page.locator(
      '.seccion__pie [data-marcar="1-principios-solid"]',
    );
    await boton.click();
    await expect(page.locator('#pct-libro')).toHaveText('33');
    await expect(page.locator('#detalle-libro')).toHaveText(
      '1 de 3 secciones leídas',
    );
    await expect(page.locator('#barra-libro')).toHaveAttribute(
      'aria-valuenow',
      '33',
    );
    await expect(boton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#aviso')).toContainText(
      'Sección marcada como leída: 1. Principios SOLID',
    );

    // Recargar: el progreso persiste en el servidor.
    await page.reload();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#pct-libro')).toHaveText('33');
    await expect(page.locator('#detalle-libro')).toHaveText(
      '1 de 3 secciones leídas',
    );
    await expect(
      page.locator('.seccion__pie [data-marcar="1-principios-solid"]'),
    ).toHaveAttribute('aria-pressed', 'true');

    // La portada refleja el progreso total: 1 de 6 secciones = 17 %.
    await irALaPortada(page);
    await expect(page.locator('#pct-total')).toHaveText('17');
    await expect(page.locator('#detalle-total')).toHaveText(
      '1 de 6 secciones leídas · 2 de 18 libros disponibles',
    );
    await expect(
      page.locator(
        'a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]',
      ),
    ).toHaveAttribute('aria-label', /33 % leído/);
  });

  test('4. selección con ratón y remarque amarillo: persiste al recargar y auto-marca la sección', async ({
    page,
  }) => {
    await abrirLibro(page);
    await iniciarSesionEditorEnLector(page);

    await seleccionarConMouse(page, '1-principios-solid', 'diseño de software');
    const menu = page.locator('#menu-remarque');
    await expect(menu).toBeVisible();
    // El menú solo ofrece dos colores: amarillo y verde claro.
    await expect(menu.locator('[data-color]')).toHaveCount(2);
    await expect(menu.locator('[data-color="yellow"]')).toHaveAttribute(
      'aria-label',
      'Resaltar en amarillo: importante',
    );
    await expect(menu.locator('[data-color="green"]')).toHaveAttribute(
      'aria-label',
      'Resaltar en verde: aprendido',
    );
    await expect(menu.locator('[data-color="blue"]')).toHaveCount(0);

    await elegirColorDeRemarque(page, 'yellow');
    const marca = page.locator('mark.remarque--yellow', {
      hasText: 'diseño de software',
    });
    await expect(marca).toBeVisible();
    await expect(marca).toHaveText('diseño de software');
    await expect(page.locator('mark.remarque')).toHaveCount(1);
    await expect(page.locator('#aviso')).toHaveText(
      'Resaltado en amarillo: importante.',
    );

    // Auto-leer: primer remarque de la sección la marca como leída.
    await expect(page.locator('#pct-libro')).toHaveText('33');
    await expect(
      page.locator('.seccion__pie [data-marcar="1-principios-solid"]'),
    ).toHaveAttribute('aria-pressed', 'true');

    // Recargar: el resaltado y el progreso reaparecen desde el servidor.
    await page.reload();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(
      page.locator('mark.remarque--yellow', { hasText: 'diseño de software' }),
    ).toBeVisible();
    await expect(page.locator('#pct-libro')).toHaveText('33');
  });

  test('5. pulsación larga táctil y remarque verde: persiste al recargar', async ({
    page,
  }) => {
    await abrirLibro(page);
    await iniciarSesionEditorEnLector(page);

    await pulsacionLargaTactil(page, '1-principios-solid', 'mantenible');
    await expect(page.locator('#menu-remarque')).toBeVisible();
    await elegirColorDeRemarque(page, 'green');

    const marca = page.locator('mark.remarque--green', {
      hasText: 'mantenible',
    });
    await expect(marca).toBeVisible();
    await expect(page.locator('#aviso')).toHaveText(
      'Resaltado en verde claro: aprendido.',
    );
    await expect(page.locator('#pct-libro')).toHaveText('33');

    await page.reload();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(
      page.locator('mark.remarque--green', { hasText: 'mantenible' }),
    ).toBeVisible();
    await expect(page.locator('#pct-libro')).toHaveText('33');
  });

  test('6. toggle: remarcar la misma selección con el mismo color quita el remarque', async ({
    page,
  }) => {
    await abrirLibro(page);
    await iniciarSesionEditorEnLector(page);

    await seleccionarConMouse(page, '1-principios-solid', 'responsabilidad');
    await elegirColorDeRemarque(page, 'yellow');
    await expect(
      page.locator('mark.remarque--yellow', { hasText: 'responsabilidad' }),
    ).toBeVisible();
    await expect(page.locator('mark.remarque')).toHaveCount(1);

    await seleccionarConMouse(page, '1-principios-solid', 'responsabilidad');
    await expect(page.locator('#menu-remarque')).toBeVisible();
    await elegirColorDeRemarque(page, 'yellow');
    await expect(page.locator('mark.remarque')).toHaveCount(0);
    await expect(page.locator('#aviso')).toHaveText('Remarque eliminado.');

    await page.reload();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('mark.remarque')).toHaveCount(0);
  });

  test('7. enlace cruzado: llega al libro destino en la sección correcta y volver restaura la posición', async ({
    page,
  }) => {
    await abrirLibro(page, '01-fundamentos');
    const enlace = page.locator('a.enlace-cruzado').first();
    await expect(enlace).toHaveAttribute(
      'href',
      '/leer?libro=02-lenguajes#2-programacion-orientada-a-objetos',
    );
    await enlace.evaluate((elemento) =>
      elemento.scrollIntoView({ block: 'center' }),
    );
    const posicionPrevia = await page.evaluate(() => window.scrollY);
    expect(posicionPrevia).toBeGreaterThan(0);

    await enlace.click();
    await expect(page).toHaveURL(
      /\/leer\?libro=02-lenguajes#2-programacion-orientada-a-objetos$/,
    );
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#titulo-libro')).toHaveText(
      'Lenguajes y Paradigmas de Programación',
    );
    const seccionDestino = page.locator(
      'section[data-slug="2-programacion-orientada-a-objetos"]',
    );
    await expect(seccionDestino).toBeInViewport();

    await page.goBack();
    await expect(page).toHaveURL(/\/leer\?libro=01-fundamentos/);
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#titulo-libro')).toHaveText(
      'Fundamentos de Ingeniería de Software',
    );
    await expect(
      page.locator('section[data-slug="1-principios-solid"] a.enlace-cruzado'),
    ).toBeInViewport();
    await expect
      .poll(
        async () =>
          Math.abs(
            (await page.evaluate(() => window.scrollY)) - posicionPrevia,
          ),
        { timeout: 5_000 },
      )
      .toBeLessThan(150);
  });

  test('8. navegación global: desde cualquier vista se llega a otro libro en dos toques', async ({
    page,
  }) => {
    // Desde el lector: volver a la biblioteca y abrir otro libro (2 toques).
    await abrirLibro(page, '01-fundamentos');
    await page.locator('a[aria-label="Volver a la biblioteca"]').click();
    await page.locator('#rejilla-libros').waitFor({ state: 'visible' });
    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=02-lenguajes"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#titulo-libro')).toHaveText(
      'Lenguajes y Paradigmas de Programación',
    );

    // Desde el lector: abrir el buscador y elegir un resultado (2 toques + texto).
    await page.locator('[data-accion="buscar"]').first().click();
    const dialogoBusqueda = page.locator('#dialogo-busqueda');
    await expect(dialogoBusqueda).toBeVisible();
    await page.locator('#busqueda-input').fill('SOLID');
    const resultado = dialogoBusqueda.locator('a.resultado-busqueda').first();
    await expect(resultado).toBeVisible();
    await expect(resultado).toHaveAttribute(
      'href',
      '/leer?libro=01-fundamentos#1-principios-solid',
    );
    await resultado.click();
    await expect(page).toHaveURL(
      /\/leer\?libro=01-fundamentos#1-principios-solid$/,
    );
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await expect(page.locator('#titulo-libro')).toHaveText(
      'Fundamentos de Ingeniería de Software',
    );
    await expect(
      page.locator('section[data-slug="1-principios-solid"]'),
    ).toBeInViewport();
  });
});

test.describe('ISS-070 · ayuda de login', () => {
  test('el helper de login deja la sesión activa para los tests', async ({
    page,
  }) => {
    await abrirLibro(page);
    await iniciarSesionUI(page);
    await expect(page.locator('body')).toHaveAttribute('data-modo', 'editor');
  });
});
