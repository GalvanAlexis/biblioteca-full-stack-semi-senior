// Catálogo de los 18 volúmenes que componen la biblioteca según el índice académico.
// "disponible" es solo el valor por defecto: la disponibilidad real la determina
// el manifiesto generado en el build a partir de los archivos de content/.

export const CATALOGO = Object.freeze([
  {
    number: 1,
    slug: '01-fundamentos',
    title: 'Fundamentos de Ingeniería de Software',
  },
  {
    number: 2,
    slug: '02-lenguajes',
    title: 'Lenguajes y Paradigmas de Programación',
  },
  {
    number: 3,
    slug: '03-estructuras-datos',
    title: 'Estructuras de Datos y Algoritmos',
  },
  { number: 4, slug: '04-arquitectura', title: 'Arquitectura de Software' },
  { number: 5, slug: '05-patrones-diseno', title: 'Patrones de Diseño' },
  { number: 6, slug: '06-bases-datos', title: 'Bases de Datos' },
  { number: 7, slug: '07-frontend', title: 'Frontend' },
  { number: 8, slug: '08-backend', title: 'Backend' },
  { number: 9, slug: '09-apis-integracion', title: 'APIs e Integración' },
  { number: 10, slug: '10-devops', title: 'DevOps e Infraestructura' },
  {
    number: 11,
    slug: '11-calidad-testing',
    title: 'Calidad de Software y Testing',
  },
  { number: 12, slug: '12-seguridad', title: 'Seguridad' },
  { number: 13, slug: '13-rendimiento', title: 'Rendimiento y Optimización' },
  {
    number: 14,
    slug: '14-metodologias',
    title: 'Metodologías y Proceso de Desarrollo',
  },
  {
    number: 15,
    slug: '15-herramientas',
    title: 'Herramientas y Entorno de Trabajo',
  },
  {
    number: 16,
    slug: '16-conceptos-emergentes',
    title: 'Conceptos Emergentes y Conocimiento Aspiracional',
  },
  { number: 17, slug: '17-transversales', title: 'Competencias Transversales' },
  { number: 18, slug: '18-autoevaluacion', title: 'Matriz de Autoevaluación' },
]);

/**
 * @param {string} slug
 * @returns {{ number: number, slug: string, title: string } | undefined}
 */
export function buscarLibroPorSlug(slug) {
  return CATALOGO.find((libro) => libro.slug === slug);
}

/**
 * @param {number} numero
 * @returns {{ number: number, slug: string, title: string } | undefined}
 */
export function buscarLibroPorNumero(numero) {
  return CATALOGO.find((libro) => libro.number === numero);
}

/**
 * Formatea un número de volumen con dos dígitos («01», «18»).
 * @param {number} numero
 * @returns {string}
 */
export function numeroLibro(numero) {
  return String(numero).padStart(2, '0');
}
