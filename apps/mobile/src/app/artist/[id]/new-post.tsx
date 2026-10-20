import { router, useLocalSearchParams } from 'expo-router';

import { CreatePostForm } from '@/features/posts/components/create-post-form';

export default function NewPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CreatePostForm artistId={id} onSuccess={() => router.back()} />;
}
