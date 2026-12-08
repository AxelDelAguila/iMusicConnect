import type { UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useDeletePost } from '../api/delete-post';
import type { Post } from '../types/post';
import { PostCard } from './PostCard';

interface Props {
  posts: UseQueryResult<Post[]>;
  authorName: string;
  authorAvatarUrl: string | null;
  emptyText: string;
  // «Artista» o «Sala · Valencia» bajo el nombre (sin él, según el autor de cada publicación)
  authorSubtitle?: string;
  // Solo artistas, desde el perfil propio: tocar el autor abre su perfil público
  onPressAuthor?: () => void;
  // Perfil propio: cada publicación tiene la opción de borrarla
  canDelete?: boolean;
}

// Publicaciones de un perfil (artista o sala), con su estado de carga, error y vacío.
export function PostList({
  posts,
  authorName,
  authorAvatarUrl,
  emptyText,
  authorSubtitle,
  onPressAuthor,
  canDelete = false,
}: Props) {
  const deletePost = useDeletePost();
  const { showToast } = useToast();
  // Publicación pendiente de confirmar su borrado
  const [toDelete, setToDelete] = useState<Post | null>(null);

  function confirmDelete() {
    const post = toDelete;
    setToDelete(null);
    if (!post) return;
    deletePost.mutate(post, {
      onSuccess: () => showToast('Publicación eliminada.'),
      onError: () => showToast('No se ha podido borrar la publicación. Inténtalo de nuevo.'),
    });
  }

  if (posts.isLoading) return <ActivityIndicator color={colors.ink} />;
  if (posts.isError) {
    return (
      <Pressable onPress={() => void posts.refetch()} accessibilityRole="button">
        <Text style={typography.bodyLarge}>No se pudieron cargar las publicaciones. Toca para reintentar.</Text>
      </Pressable>
    );
  }
  if (!posts.data?.length) {
    return <Text style={typography.bodyLarge}>{emptyText}</Text>;
  }

  return (
    <View style={styles.list}>
      {posts.data.map((post) => (
        <PostCard
          key={post.id}
          framed
          post={post}
          artistName={authorName}
          artistAvatarUrl={authorAvatarUrl}
          authorSubtitle={authorSubtitle}
          onPressAuthor={onPressAuthor}
          onDelete={canDelete && !deletePost.isPending ? () => setToDelete(post) : undefined}
        />
      ))}
      <ConfirmSheet
        visible={toDelete !== null}
        title="¿Borrar esta publicación?"
        message="Se eliminará de tu perfil y ningún usuario podrá verla. Esta acción no se puede deshacer."
        confirmLabel="Borrar"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Mismas tarjetas que el feed de «Conocer»: el hueco basta para separarlas
  list: { gap: 16 },
});
