-- Artista borra una publicación: además de los posts (ya cubiertos por posts_delete),
-- los fragmentos de canción (tracks con is_snippet) los pueden borrar los owner/admin
-- del artista, los mismos que pueden publicarlos y borrar su audio (track_audio_delete).

begin;

drop policy if exists tracks_snippet_delete on public.tracks;

create policy tracks_snippet_delete
on public.tracks
for delete
to authenticated
using (
  is_snippet
  and public.is_artist_member(
    artist_profile_id,
    array['owner', 'admin']::public.member_role[]
  )
);

commit;
