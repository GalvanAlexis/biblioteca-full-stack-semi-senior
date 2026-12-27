// Utilidades compartidas por la portada y el lector.

/**
 * Escapa texto para insertarlo en plantillas HTML.
 * @param {unknown} valor
 * @returns {string}
 */
export function escaparHtml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Iconos SVG en línea (sin dependencias externas). */
export const ICONOS = Object.freeze({
  check:
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  circulo:
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg>',
  lista:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  flechaIzq:
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copiar:
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><rect x="8.5" y="8.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  libro:
    '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false"><path d="M6 7.5c3.4-1.2 6.8-1 10 1 3.2-2 6.6-2.2 10-1v17c-3.4-1.2-6.8-1-10 1-3.2-2-6.6-2.2-10-1v-17z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M16 8.5v17" stroke="currentColor" stroke-width="1.9"/><path d="M9.5 12.5c1.6-.3 3.2-.2 4.5.4M9.5 16c1.6-.3 3.2-.2 4.5.4M18 12.9c1.3-.6 2.9-.7 4.5-.4M18 16.4c1.3-.6 2.9-.7 4.5-.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
});

let temporizadorAviso = null;

/**
 * Muestra un aviso breve y accesible en el elemento #aviso.
 * @param {string} mensaje
 * @param {{ duracion?: number }} [opciones]
 */
export function mostrarAviso(mensaje, opciones = {}) {
  const aviso = document.getElementById('aviso');
  if (!aviso) return;
  aviso.textContent = mensaje;
  aviso.classList.add('aviso--visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(
    () => aviso.classList.remove('aviso--visible'),
    opciones.duracion ?? 2400,
  );
}

/**
 * Prefiere movimiento reducido cuando el usuario lo ha solicitado.
 * @returns {boolean}
 */
export function prefiereMovimientoReducido() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
