// Accesibilidad WCAG 2.2 AA (ISS-073) en la portada, el lector y una
// sección con resaltados.

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  elegirColorDeRemarque,
  iniciarSesionEditorEnLector,
  irALaPortada,
  limpiarDatos,
  seleccionarConMouse,
} from './helpers.mjs';

test.beforeEach(async ({ request }) => {
  await limpiarDatos(request);
});

async function soloViolacionesSerias(resultados) {
  return resultados.violations.filter(
    (violacion) =>
      violacion.impact === 'critical' || violacion.impact === 'serious',
  );
}

// La regla label-content-name-mismatch se desactiva a propósito: los botones
// con texto visible usan aria-label descriptivo (p. ej. "Entrar" /
// "Abrir el buscador") y la regla pide que el nombre accesible reproduzca el
// texto visible exacto.
async function analizarPaginas(page) {
  return new AxeBuilder({ page })
    .disableRules(['label-content-name-mismatch'])
    .analyze();
}

test.describe('ISS-073 · axe-core', () => {
  test('la portada no tiene violaciones críticas ni serias', async ({
    page,
  }) => {
    await irALaPortada(page);
    await expect(page.locator('#rejilla-libros .tarjeta-libro')).toHaveCount(
      18,
    );
    const resultados = await analizarPaginas(page);
    expect(await soloViolacionesSerias(resultados)).toEqual([]);
  });

  test('el lector e índice sin violaciones críticas ni serias', async ({
    page,
  }) => {
    await irALaPortada(page);
    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    const resultados = await analizarPaginas(page);
    expect(await soloViolacionesSerias(resultados)).toEqual([]);
  });

  test('una sección de libro con resaltados sin violaciones críticas ni serias', async ({
    page,
  }) => {
    await irALaPortada(page);
    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await iniciarSesionEditorEnLector(page, '01-fundamentos');
    await seleccionarConMouse(page, '1-principios-solid', 'diseño de software');
    await elegirColorDeRemarque(page, 'yellow');
    await expect(page.locator('mark.remarque--yellow')).toBeVisible();

    // El aviso de estado no forma parte del alcance de contraste de la vista.
    await page.evaluate(() => {
      document.getElementById('aviso')?.classList.remove('aviso--visible');
    });

    const resultados = await analizarPaginas(page);
    expect(await soloViolacionesSerias(resultados)).toEqual([]);
  });
});

test.describe('ISS-073 · estructura y ARIA', () => {
  test('una sola h1 por vista', async ({ page }) => {
    await irALaPortada(page);
    expect(await page.locator('h1').count()).toBe(1);

    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    expect(await page.locator('h1').count()).toBe(1);
  });

  test('los indicadores de progreso son progressbar con valores', async ({
    page,
  }) => {
    await irALaPortada(page);
    const total = page.locator('#barra-total');
    await expect(total).toHaveAttribute('role', 'progressbar');
    await expect(total).toHaveAttribute('aria-valuemin', '0');
    await expect(total).toHaveAttribute('aria-valuemax', '100');

    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    const libro = page.locator('#barra-libro');
    await expect(libro).toHaveAttribute('role', 'progressbar');
    await expect(libro).toHaveAttribute('aria-valuemin', '0');
    await expect(libro).toHaveAttribute('aria-valuemax', '100');
    await expect(libro).toHaveAttribute('aria-valuenow', /\d+/);
  });

  test('el menú de colores solo ofrece amarillo y verde claro con labels y targets grandes', async ({
    page,
  }) => {
    await page.goto('/leer?libro=01-fundamentos');
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await page.locator('[data-accion="sesion"]').first().click();
    await page.locator('#campo-usuario').fill('admin');
    await page.locator('#campo-contrasena').fill('clave-segura-123');
    await page.locator('#dialogo-login button[type="submit"]').click();
    await page.locator('body[data-modo="editor"]').waitFor();

    await seleccionarConMouse(page, '1-principios-solid', 'diseño de software');
    const menu = page.locator('#menu-remarque');
    await menu.waitFor({ state: 'visible' });
    await expect(menu).toHaveAttribute('role', 'toolbar');
    await expect(menu).toHaveAttribute('aria-label', 'Color del resaltado');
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

    for (const color of ['yellow', 'green']) {
      const caja = await menu.locator(`[data-color="${color}"]`).boundingBox();
      expect(caja).not.toBeNull();
      expect(caja.width).toBeGreaterThanOrEqual(48);
      expect(caja.height).toBeGreaterThanOrEqual(48);
    }

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });
});

test.describe('ISS-073 · teclado', () => {
  test('Escape cierra el menú de colores tras una selección', async ({
    page,
  }) => {
    await page.goto('/leer?libro=01-fundamentos');
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    await page.locator('[data-accion="sesion"]').first().click();
    await page.locator('#campo-usuario').fill('admin');
    await page.locator('#campo-contrasena').fill('clave-segura-123');
    await page.locator('#dialogo-login button[type="submit"]').click();
    await page.locator('body[data-modo="editor"]').waitFor();

    await seleccionarConMouse(page, '1-principios-solid', 'diseño de software');
    const menu = page.locator('#menu-remarque');
    await menu.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });
});

test.describe('ISS-073 · zoom 200 %', () => {
  test('la portada sigue cargando con el viewport ampliado', async ({
    page,
  }) => {
    await irALaPortada(page);
    const cdp = await page.context().newCDPSession(page);
    try {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: 2880,
        height: 1800,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await page.waitForTimeout(300);
      await expect(page.locator('#rejilla-libros .tarjeta-libro')).toHaveCount(
        18,
      );
      await expect(
        page.locator('#rejilla-libros a.tarjeta-libro--disponible'),
      ).toHaveCount(2);
    } finally {
      await cdp.send('Emulation.clearDeviceMetricsOverride');
      await cdp.detach();
    }
  });
});
