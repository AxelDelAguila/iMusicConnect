/**
 * PA 1010 - Contenido inapropiado.
 *
 * Cada reseña pasa por tres filtros:
 *  - ok:      participa en el resumen tal cual
 *  - redact:  participa, pero con los datos personales enmascarados
 *             (así no descartamos reseñas legítimas solo porque citan una web)
 *  - exclude: insultos/ataques -> se OMITE del resumen y NO cuenta para el mínimo
 */

/** Insultos/ataques que descalifican la reseña (lista mejorable en el futuro) */
const EXCLUDE_PATTERNS: RegExp[] = [
  /\bimb[eé]cil\b/i,
  /\bidiotas?\b/i,
  /\best[uú]pid[oa]s?\b/i,
  /\bretardad[oa]s?\b/i,
  /\bmierda\b/i,
  /\bmaleducad[oa]s?\b/i,
  /\bbasura\b/i,
];

/** Datos personales que se enmascaran en vez de descartar la reseña */
const REDACT_PATTERNS: Array<{ regex: RegExp; replacement: string }> = [
  { regex: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, replacement: '[correo]' },
  { regex: /\b(?:\+34\s?)?[678][\d\s-.]{7,}\b/g, replacement: '[teléfono]' },
  { regex: /\bhttps?:\/\/\S+/gi, replacement: '[enlace]' },
  { regex: /@[A-Za-z0-9_.-]{2,}/g, replacement: '[usuario]' },
];

export type ModerationResult =
  | { verdict: 'ok'; text: string }
  | { verdict: 'redact'; text: string }
  | { verdict: 'exclude'; text: string };

export function moderateReviewText(raw: string): ModerationResult {
  const text = raw.trim();
  if (!text) return { verdict: 'exclude', text: '' };

  let redacted = text;
  let touched = false;
  for (const { regex, replacement } of REDACT_PATTERNS) {
    redacted = redacted.replace(regex, replacement);
    touched = touched || redacted !== text;
  }
  if (touched) {
    return { verdict: 'redact', text: redacted };
  }

  if (EXCLUDE_PATTERNS.some((regex) => regex.test(text))) {
    return { verdict: 'exclude', text: '' };
  }

  return { verdict: 'ok', text };
}
