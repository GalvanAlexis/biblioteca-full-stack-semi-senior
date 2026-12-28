// Medición de rendimiento de la biblioteca (ISS-074).
// Los presupuestos: LCP ≤ 2.5 s, CLS ≤ 0.1, peso del landing (gzip) ≤
// 200 KB sin contar Markdown, apertura de libro ≤ 1 s (≤ 300 ms con
// caché) y el Markdown se carga solo al abrir un libro.

import { expect, test } from '@playwright/test';

const LIMITE_PESO_GZIP_KB = 200;
const LIMITE_LCP_MS = 2500;
const LIMITE_CLS = 0.1;
const LIMITE_APERTURA_MS = 1000;
const LIMITE_APERTURA_CACHEADA_MS = 300;

test.describe('ISS-074 · rendimiento', () => {
  test('el peso del landing (gzip) no supera 200 KB sin contar Markdown', async ({
    page,
  }) => {
    const rutas = [
      '/',
      '/css/styles.css',
      '/js/landing.js',
      '/js/busqueda.js',
      '/favicon.svg',
    ];
    let total = 0;
    for (const ruta of rutas) {
      const respuesta = await page.request.get(ruta);
      expect(respuesta.ok()).toBeTruthy();
      if (respuesta.headers()['content-encoding'] === 'gzip') {
        const longitud = Number.parseInt(
          String(respuesta.headers()['content-length'] ?? '0'),
          10,
        );
        total += Number.isFinite(longitud) ? longitud : 0;
      }
    }
    expect(total).toBeLessThanOrEqual(LIMITE_PESO_GZIP_KB * 1024);
  });

  test('LCP ≤ 2.5 s y CLS ≤ 0.1 en la landing (4G simulada)', async ({
    page,
  }) => {
    const cdp = await page.context().newCDPSession(page);
    try {
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 400,
        downloadThroughput: (1.6 * 1024 * 1024) / 8,
        uploadThroughput: (750 * 1024) / 8,
      });
      await page.goto('/');
      await page.locator('#rejilla-libros').waitFor({ state: 'visible' });

      const mediciones = await page.evaluate(async () => {
        const resultado = { lcp: 0, cls: 0 };
        const observadorLcp = new PerformanceObserver((lista) => {
          for (const entrada of lista.getEntries()) {
            if (entrada.startTime > resultado.lcp) {
              resultado.lcp = entrada.startTime;
            }
          }
        });
        observadorLcp.observe({
          type: 'largest-contentful-paint',
          buffered: true,
        });
        const observadorCls = new PerformanceObserver((lista) => {
          for (const entrada of lista.getEntries()) {
            if (entrada.value > 0) resultado.cls += entrada.value;
          }
        });
        observadorCls.observe({ type: 'layout-shift', buffered: true });
        await new Promise((resolver) => setTimeout(resolver, 500));
        return resultado;
      });

      expect(mediciones.lcp).toBeLessThanOrEqual(LIMITE_LCP_MS);
      expect(mediciones.cls).toBeLessThanOrEqual(LIMITE_CLS);
    } finally {
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1,
      });
      await cdp.detach();
    }
  });

  test('el Markdown se carga solo al abrir un libro', async ({ page }) => {
    const peticiones = [];
    page.on('request', (peticion) => {
      if (
        peticion.url().includes('/content/') &&
        peticion.url().endsWith('.md')
      ) {
        peticiones.push(peticion.url());
      }
    });

    await page.goto('/');
    await page.locator('#rejilla-libros').waitFor({ state: 'visible' });
    await page.waitForTimeout(300);
    expect(peticiones).toEqual([]);

    await page
      .locator('a.tarjeta-libro--disponible[href="/leer?libro=01-fundamentos"]')
      .click();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    expect(peticiones.length).toBeGreaterThan(0);
    expect(
      peticiones.some((url) => url.includes('/content/01-fundamentos.md')),
    ).toBeTruthy();
  });

  test('apertura de libro ≤ 1 s, y ≤ 300 ms con caché', async ({ page }) => {
    const url = '/leer?libro=01-fundamentos';

    let inicio = Date.now();
    await page.goto(url);
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    const apertura = Date.now() - inicio;
    expect(apertura).toBeLessThanOrEqual(LIMITE_APERTURA_MS);

    inicio = Date.now();
    await page.reload();
    await page.locator('#contenido[aria-busy="false"]').waitFor();
    const aperturaCache = Date.now() - inicio;
    expect(aperturaCache).toBeLessThanOrEqual(LIMITE_APERTURA_CACHEADA_MS);
  });
});
