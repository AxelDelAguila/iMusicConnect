// Tiempo desde la publicación, como en el diseño: «4 h», «2 d»
export function formatTimeAgo(createdAt: string, now: number = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / 60000));
  if (minutes < 60) return `${Math.max(1, minutes)} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} d`;
  return new Date(createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

// La base de datos guarda un solo texto: la primera línea hace de título y el resto de cuerpo
export function splitPostBody(body: string | null): { title: string | null; text: string | null } {
  const trimmed = body?.trim();
  if (!trimmed) return { title: null, text: null };
  const [first, ...rest] = trimmed.split('\n');
  const text = rest.join('\n').trim();
  return text ? { title: first.trim(), text } : { title: null, text: first.trim() };
}

// Línea bajo el nombre del autor: «Artista», o «Sala · Valencia» (sin ciudad, solo «Sala»)
export function authorSubtitle(type: 'artist' | 'venue', city?: string | null): string {
  if (type === 'artist') return 'Artista';
  return city ? `Sala · ${city}` : 'Sala';
}

// Solo se muestran fotos: aún no hay reproductor de vídeo
export function isImagePath(path: string): boolean {
  return !path.toLowerCase().endsWith('.mp4');
}
