
import { useEffect, useState } from 'react';

import { useSession } from '@/features/auth/api/use-session';
import { supabase } from '@/lib/supabase';

export function useFollowUser(followedId: string) {
  const { session, isLoading: sessionLoading } = useSession();
  const userId = session?.user.id;

  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // PA3: Comprobar si ya sigue al usuario
  useEffect(() => {
    let active = true;

    setIsFollowing(false);
    setError(null);
    setIsLoading(true);

    if (!userId || !followedId || userId === followedId) {
      setIsLoading(false);
      return;
    }

    async function loadFollow() {
      const { data, error: queryError } = await supabase
        .from('user_follows')
        .select('followed_id')
        .eq('follower_id', userId)
        .eq('followed_id', followedId)
        .maybeSingle();

      if (!active) return;

      if (queryError) {
        setError('No se ha podido comprobar el seguimiento.');
      } else {
        setIsFollowing(data !== null);
      }

      setIsLoading(false);
    }

    void loadFollow();

    return () => {
      active = false;
    };
  }, [userId, followedId]);

  // PA1, PA2 y PA6: Seguir a otro usuario
  async function follow() {
    if (sessionLoading) return 'error';
    if (!userId) return 'needs-login';
    if (userId === followedId) return 'error';
    if (isLoading) return 'error';
    if (isFollowing) return 'ok';

    setIsLoading(true);
    setError(null);

    const { error: insertError } = await supabase
      .from('user_follows')
      .insert({
        follower_id: userId,
        followed_id: followedId,
      });

    setIsLoading(false);

    if (insertError) {
      setError('No se ha podido seguir al usuario.');
      return 'error';
    }

    setIsFollowing(true);
    return 'ok';
  }

  // PA4: Dejar de seguir
  async function unfollow() {
    if (sessionLoading) return 'error';
    if (!userId) return 'needs-login';
    if (isLoading) return 'error';
    if (!isFollowing) return 'ok';

    setIsLoading(true);
    setError(null);

    const { error: deleteError } = await supabase
      .from('user_follows')
      .delete()
      .eq('follower_id', userId)
      .eq('followed_id', followedId);

    setIsLoading(false);

    if (deleteError) {
      setError('No se ha podido dejar de seguir al usuario.');
      return 'error';
    }

    setIsFollowing(false);
    return 'ok';
  }

  return {
    isFollowing,
    isLoading: isLoading || sessionLoading,
    error,
    isOwnProfile: userId === followedId,
    follow,
    unfollow,
  };
}
