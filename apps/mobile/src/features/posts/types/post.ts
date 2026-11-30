// En nombre de quién se publica: un artista o una sala (cada publicación tiene uno solo)
export type PostAuthor = { type: 'artist' | 'venue'; id: string; name: string };

export type Post = {
  id: string;
  artist_profile_id: string | null; // de un artista…
  venue_id: string | null; // …o de una sala (UT Sala crea una publicación)
  author_user_id: string | null;
  body: string | null;
  media_paths: string[];
  event_id: string | null;
  created_at: string;
  updated_at: string;
};
