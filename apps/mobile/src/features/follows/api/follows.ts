import { supabase } from '@/lib/supabase';

export type FollowTarget = 'user' | 'artist' | 'venue';

// Tabla y columna del perfil seguido para cada tipo
const FOLLOW_TABLES = {
  user: { table: 'user_follows', column: 'followed_id' },
  artist: { table: 'artist_follows', column: 'artist_profile_id' },
  venue: { table: 'venue_follows', column: 'venue_id' },
} as const satisfies Record<FollowTarget, { table: string; column: string }>;

const UNIQUE_VIOLATION = '23505';

// Ids de los perfiles de un tipo que sigue el usuario
export async function getFollowedIds(userId: string, target: FollowTarget): Promise<string[]> {
  const { table, column } = FOLLOW_TABLES[target];
  const { data, error } = await supabase
    .from(table)
    .select(column)
    .eq('follower_id', userId)
    .returns<Record<string, string>[]>();
  if (error) throw error;
  return (data ?? []).map((row) => row[column]);
}

export async function followTarget(userId: string, target: FollowTarget, targetId: string): Promise<void> {
  const { table, column } = FOLLOW_TABLES[target];
  const { error } = await supabase.from(table).insert({ follower_id: userId, [column]: targetId });
  // Ya lo seguía (p. ej. desde otro móvil): el resultado es el mismo
  if (error && error.code !== UNIQUE_VIOLATION) throw error;
}

export async function unfollowTarget(userId: string, target: FollowTarget, targetId: string): Promise<void> {
  const { table, column } = FOLLOW_TABLES[target];
  const { error } = await supabase.from(table).delete().eq('follower_id', userId).eq(column, targetId);
  if (error) throw error;
}