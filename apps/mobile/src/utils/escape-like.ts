// Escapa comodines de LIKE/ILIKE para que el texto del usuario se busque literal.
export const escapeLike = (term: string) => term.replace(/[\\%_]/g, (c) => `\\${c}`);
