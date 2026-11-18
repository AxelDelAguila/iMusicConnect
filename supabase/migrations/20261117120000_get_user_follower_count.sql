-- Obtener el número total de seguidores de un usuario.
-- SECURITY DEFINER permite contar seguidores
-- independientemente de las políticas RLS del usuario.

CREATE OR REPLACE FUNCTION public.get_user_follower_count(
  target_user_id uuid
)
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COUNT(*)
  FROM public.user_follows
  WHERE followed_id = target_user_id;
$$;

REVOKE ALL ON FUNCTION public.get_user_follower_count(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_user_follower_count(uuid)
TO anon, authenticated;