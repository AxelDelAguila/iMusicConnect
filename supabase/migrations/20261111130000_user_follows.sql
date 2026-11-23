
-- UT 964: Usuario sigue el perfil de otro usuario

CREATE TABLE public.user_follows (
    follower_id UUID NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    followed_id UUID NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (follower_id, followed_id),

    CONSTRAINT no_self_follow
        CHECK (follower_id <> followed_id)
);

-- Seguridad: cada usuario gestiona sus propios seguimientos.

ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their follows"
ON public.user_follows
FOR SELECT
TO authenticated
USING (follower_id = auth.uid());

CREATE POLICY "Users can follow others"
ON public.user_follows
FOR INSERT
TO authenticated
WITH CHECK (follower_id = auth.uid());

CREATE POLICY "Users can unfollow others"
ON public.user_follows
FOR DELETE
TO authenticated
USING (follower_id = auth.uid());
