import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type MyProfile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
};

// Datos públicos del usuario con sesión (tabla users)
async function getMyProfile(userId: string): Promise<MyProfile> {
  const { data, error } = await supabase
    .from('users')
    .select('id, username, display_name, avatar_url')
    .eq('id', userId)
    .single<MyProfile>();

  if (error) throw error;
  return data;
}

export function useMyProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['users', 'me', userId],
    queryFn: () => getMyProfile(userId!),
    enabled: !!userId,
  });
}
