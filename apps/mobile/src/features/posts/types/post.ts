export type Post = {
  id: string;
  artist_profile_id: string;
  author_user_id: string | null;
  body: string | null;
  media_paths: string[];
  event_id: string | null;
  created_at: string;
  updated_at: string;
};
