BEGIN;

-- UT 1754: Artista publica canción

-- 1. Ampliar la tabla tracks para publicar fragmentos de canciones

ALTER TABLE public.tracks
    ADD COLUMN spotify_url text,
    ADD COLUMN description varchar(500),
    ADD COLUMN is_snippet boolean NOT NULL DEFAULT false;


-- 2. Restricciones específicas para los fragmentos de audio

ALTER TABLE public.tracks
    ADD CONSTRAINT tracks_snippet_duration_check
    CHECK (
        NOT is_snippet
        OR (
            duration_seconds IS NOT NULL
            AND duration_seconds BETWEEN 1 AND 30
        )
    ),

    ADD CONSTRAINT tracks_snippet_standalone_check
    CHECK (
        NOT is_snippet
        OR (
            album_id IS NULL
            AND track_number IS NULL
        )
    ),

    ADD CONSTRAINT tracks_snippet_title_check
    CHECK (
        NOT is_snippet
        OR length(btrim(title)) > 0
    );

-- 3. Crear el bucket para los fragmentos de audio

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'track-audio',
    'track-audio',
    true,
    10485760,
    ARRAY[
        'audio/mpeg',
        'audio/mp4',
        'audio/x-m4a',
        'audio/wav',
        'audio/x-wav'
    ]
);


-- 4. Permitir la subida de audio a propietarios y administradores

CREATE POLICY track_audio_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'track-audio'
    AND public.is_artist_member(
        ((storage.foldername(name))[1])::uuid,
        ARRAY['owner', 'admin']::public.member_role[]
    )
);


-- 5. Permitir la eliminación de archivos de audio

CREATE POLICY track_audio_delete
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'track-audio'
    AND public.is_artist_member(
        ((storage.foldername(name))[1])::uuid,
        ARRAY['owner', 'admin']::public.member_role[]
    )
);

-- 6. Permitir la consulta de archivos para gestionar su eliminación

CREATE POLICY track_audio_select
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'track-audio'
    AND public.is_artist_member(
        ((storage.foldername(name))[1])::uuid,
        ARRAY['owner', 'admin']::public.member_role[]
    )
);

-- 7. Optimizar la consulta de fragmentos por artista

CREATE INDEX tracks_artist_snippets_idx
ON public.tracks (artist_profile_id, created_at DESC)
WHERE is_snippet = true;

COMMIT;
