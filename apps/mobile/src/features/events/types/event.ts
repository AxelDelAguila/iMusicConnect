export type EventStatus = 'scheduled' | 'cancelled' | 'finished';

export type Event = {
  id: string;
  artist_profile_id: string | null;
  venue_id: string | null;
  title: string;
  description: string | null;
  venue_name: string | null;
  address: string | null;
  picture_url: string | null;
  starts_at: string;
  ends_at: string | null;
  ticket_url: string | null;
  price: number | null;
  genres: string[]; // UT 976: un género, p. ej. ["rock"] o ["hip-hop"]; vacío en eventos anteriores
  status: EventStatus;
  created_at: string;
  updated_at: string;
};

// Quién organiza: un artista o una sala que el usuario gestiona (owner/admin).
export type Organizer =
  | { type: 'artist'; id: string; name: string }
  | { type: 'venue'; id: string; name: string };
