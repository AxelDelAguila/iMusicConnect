import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { BackIcon, TicketIcon } from '@/components/icons/UiIcons';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { PillButton } from '@/components/ui/PillButton';
import { typography } from '@/theme/typography';

import { getPostMediaUrl } from '../api/upload-post-media';
import { authorSubtitle as defaultSubtitle, isImagePath, splitPostBody } from '../format';
import type { Post } from '../types/post';
import { postCardFrame } from './card-style';
import { PostAuthorHeader } from './PostAuthorHeader';

interface Props {
  post: Post;
  artistName: string;
  artistAvatarUrl: string | null;
  // «Artista» o «Sala · Valencia» bajo el nombre; sin él, «Artista» o «Sala» según el autor
  authorSubtitle?: string;
  // Solo artistas: tocar la foto o el nombre abre su perfil público
  onPressAuthor?: () => void;
  // Solo en el perfil propio: muestra la papelera para borrar la publicación
  onDelete?: () => void;
  // Tarjeta blanca con sombra para separar cada publicación (feed y perfiles)
  framed?: boolean;
}

const PHOTO_HEIGHT = 216;
const CAROUSEL_PHOTO_WIDTH = 290;
const CAROUSEL_GAP = 16;

// «publicacion Foto» / «publicacion Fotos» del diseño: autor, texto y fotos.
export function PostCard({
  post,
  artistName,
  artistAvatarUrl,
  authorSubtitle,
  onPressAuthor,
  onDelete,
  framed = false,
}: Props) {
  const { title, text } = splitPostBody(post.body);
  const photos = post.media_paths.filter(isImagePath).map(getPostMediaUrl);

  return (
    <View style={[styles.card, framed && styles.framedCard]}>
      <PostAuthorHeader
        name={artistName}
        avatarUrl={artistAvatarUrl}
        subtitle={authorSubtitle ?? defaultSubtitle(post.artist_profile_id ? 'artist' : 'venue')}
        createdAt={post.created_at}
        onPress={onPressAuthor}
        onDelete={onDelete}
      />

      {title || text ? (
        <View style={[styles.texts, framed && styles.framedTexts]}>
          {title ? <Text style={typography.bodyLarge}>{title}</Text> : null}
          {text ? <Text style={typography.body}>{text}</Text> : null}
        </View>
      ) : null}

      {photos.length === 1 ? (
        <Image
          source={{ uri: photos[0] }}
          style={[styles.singlePhoto, framed && styles.framedPhoto]}
          resizeMode="cover"
        />
      ) : null}
      {photos.length > 1 ? <PhotoCarousel photos={photos} inset={framed} /> : null}

      {/* Adjuntos como botones abajo: publicación vinculada a un evento → su página */}
      {post.event_id ? (
        <View style={styles.actions}>
          <PillButton
            label="Ver evento"
            accent
            icon={<TicketIcon />}
            onPress={() => router.push({ pathname: '/events/[id]', params: { id: post.event_id! } })}
          />
        </View>
      ) : null}
    </View>
  );
}

// Varias fotos: carrusel horizontal con botón para pasar a la siguiente
// inset: dentro de una tarjeta, la primera y la última foto no tocan el borde
function PhotoCarousel({ photos, inset = false }: { photos: string[]; inset?: boolean }) {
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
        contentContainerStyle={[styles.carousel, inset && styles.carouselInset]}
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
  framedCard: postCardFrame,
  framedTexts: { paddingVertical: 0 },
  framedPhoto: { width: undefined, alignSelf: 'stretch', marginHorizontal: 16, borderRadius: 16 },
  texts: { padding: 16, gap: 16 },
  singlePhoto: { width: '100%', height: PHOTO_HEIGHT },
  carousel: { gap: CAROUSEL_GAP },
  carouselInset: { paddingHorizontal: 16 },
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
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingTop: 12 },
});
