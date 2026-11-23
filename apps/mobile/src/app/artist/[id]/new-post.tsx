import { router, useLocalSearchParams } from 'expo-router';

import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreatePostForm } from '@/features/posts/components/create-post-form';

export default function NewPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    // Tiene que ser miembro del artista de la URL (mismo criterio que posts_insert)
    <RequireAccess allow={(a) => a.artists.some((artist) => artist.id === id)}>
      <CreatePostForm artistId={id} onSuccess={() => router.back()} />
    </RequireAccess>
  );
}
