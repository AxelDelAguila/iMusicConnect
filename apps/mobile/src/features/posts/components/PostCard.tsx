import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { BackIcon, TrashIcon } from '@/components/icons/UiIcons';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { getPostMediaUrl } from '../api/upload-post-media';
import { formatTimeAgo, isImagePath, splitPostBody } from '../format';
import type { Post } from '../types/post';

interface Props {
  post: Post;
  artistName: string;
  artistAvatarUrl: string | null;
  // En el feed, tocar el autor abre su perfil (en el propio perfil no hace falta)
  onPressAuthor?: () => void;
  // Solo en el perfil propio: muestra la papelera para borrar la publicación
  onDelete?: () => void;
}

const PHOTO_HEIGHT = 216;
const CAROUSEL_PHOTO_WIDTH = 290;
const CAROUSEL_GAP = 16;

// «publicacion Foto» / «publicacion Fotos» del diseño: autor, texto y fotos.
export function PostCard({ post, artistName, artistAvatarUrl, onPressAuthor, onDelete }: Props) {
  const { title, text } = splitPostBody(post.body);
  const photos = post.media_paths.filter(isImagePath).map(getPostMediaUrl);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          style={[styles.author, styles.flex]}
          onPress={onPressAuthor}
          disabled={!onPressAuthor}
          accessibilityRole={onPressAuthor ? 'link' : undefined}
          accessibilityLabel={onPressAuthor ? `Ver perfil de ${artistName}` : undefined}
        >
          {artistAvatarUrl ? (
            <Image source={{ uri: artistAvatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.initials}>{getInitials(artistName)}</Text>
            </View>
          )}
          <Text style={[typography.bodyMedium, styles.flex]} numberOfLines={1}>
            {artistName}
          </Text>
          <Text style={[typography.body, styles.muted]}>{formatTimeAgo(post.created_at)}</Text>
        </Pressable>
        {onDelete ? (
          <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel="Borrar publicación">
            <TrashIcon />
          </Pressable>
        ) : null}
      </View>

      {title || text ? (
        <View style={styles.texts}>
          {title ? <Text style={typography.bodyLarge}>{title}</Text> : null}
          {text ? <Text style={typography.body}>{text}</Text> : null}
        </View>
      ) : null}

      {photos.length === 1 ? (
        <Image source={{ uri: photos[0] }} style={styles.singlePhoto} resizeMode="cover" />
      ) : null}
      {photos.length > 1 ? <PhotoCarousel photos={photos} /> : null}

      {/* Publicación vinculada a un evento: enlace a su página */}
      {post.event_id ? (
        <Pressable
          style={styles.eventLink}
          onPress={() => router.push({ pathname: '/events/[id]', params: { id: post.event_id! } })}
          accessibilityRole="link"
        >
          <Text style={[typography.bodyMedium, styles.eventLinkText]}>Ver evento ›</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Varias fotos: carrusel horizontal con botón para pasar a la siguiente
function PhotoCarousel({ photos }: { photos: string[] }) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const step = CAROUSEL_PHOTO_WIDTH + CAROUSEL_GAP;
  const isLast = index >= photos.length - 1;

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}
        scrollEventThrottle={16}
        onScroll={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / step))}
      >
        {photos.map((uri) => (
          <Image key={uri} source={{ uri }} style={styles.carouselPhoto} resizeMode="cover" />
        ))}
      </ScrollView>
      {!isLast ? (
        <View style={styles.next}>
          <GlassIconButton
            icon={
              <View style={styles.flip}>
                <BackIcon />
              </View>
            }
            onPress={() => scrollRef.current?.scrollTo({ x: (index + 1) * step, animated: true })}
            accessibilityLabel="Siguiente foto"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, overflow: 'hidden' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  avatarPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { ...typography.body, color: colors.white },
  muted: { opacity: 0.6 },
  texts: { padding: 16, gap: 16 },
  singlePhoto: { width: '100%', height: PHOTO_HEIGHT },
  carousel: { gap: CAROUSEL_GAP },
  carouselPhoto: {
    width: CAROUSEL_PHOTO_WIDTH,
    height: PHOTO_HEIGHT,
    borderRadius: 20,
  },
  // Flecha centrada en vertical, a la derecha
  next: {
    position: 'absolute',
    right: 8,
    top: PHOTO_HEIGHT / 2 - 18,
  },
  flip: { transform: [{ scaleX: -1 }] },
  eventLink: { paddingHorizontal: 16, paddingTop: 12 },
  eventLinkText: { textDecorationLine: 'underline' },
});
