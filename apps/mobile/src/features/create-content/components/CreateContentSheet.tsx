import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import type { MyArtist } from '@/features/artists/api/get-my-artists';
import type { PostAuthor } from '@/features/posts/types/post';
import type { UserAccess } from '@/features/auth/hooks/use-user-role';

interface Props {
  visible: boolean;
  access: UserAccess;
  onClose: () => void;
}

type CreationAction = 'post' | 'song';

// Selector del botón "+" (ventana con degradado del diseño): crear publicación, canción o evento
// según el rol. Si hay varios autores posibles, primero se elige con cuál.
export function CreateContentSheet({ visible, access, onClose }: Props) {
  const [pickingAuthor, setPickingAuthor] = useState<CreationAction | null>(null);

  const songArtists = access.artists.filter(
    (artist) => artist.role === 'owner' || artist.role === 'admin'
  );

  function close() {
    setPickingAuthor(null);
    onClose();
  }

  function goToNewPost(author: PostAuthor) {
    close();

    if (author.type === 'artist') {
      router.push({
        pathname: '/artist/[id]/new-post',
        params: { id: author.id },
      });
    } else {
      router.push({
        pathname: '/venue/[id]/new-post',
        params: { id: author.id },
      });
    }
  }

  function goToNewSong(artist: MyArtist) {
    close();
    router.push({
      pathname: '/artist/[id]/new-song',
      params: { id: artist.id },
    });
  }

  function handleCreatePost() {
    const [first] = access.postAuthors;

    if (access.postAuthors.length === 1 && first) {
      goToNewPost(first);
    } else if (access.postAuthors.length > 1) {
      setPickingAuthor('post');
    }
  }

  function handleCreateSong() {
    const [first] = songArtists;

    if (songArtists.length === 1 && first) {
      goToNewSong(first);
    } else if (songArtists.length > 1) {
      setPickingAuthor('song');
    }
  }

  function handleCreateEvent() {
    close();
    router.push('/events/new');
  }

  return (
    <GradientSheet
      visible={visible}
      title={pickingAuthor === 'post' ? '¿Con quién publicas?' : pickingAuthor === 'song' ? '¿Con qué artista?' : 'Crear'}
      onClose={close}
    >
      <View style={styles.options}>
        {pickingAuthor ? (
          <>
            {pickingAuthor === 'post'
              ? access.postAuthors.map((author) => (
                  <CtaButton
                    key={`${author.type}-${author.id}`}
                    label={`${author.name} (${author.type === 'artist' ? 'artista' : 'sala'})`}
                    variant="light"
                    onPress={() => goToNewPost(author)}
                  />
                ))
              : songArtists.map((artist) => (
                  <CtaButton key={artist.id} label={artist.name} variant="light" onPress={() => goToNewSong(artist)} />
                ))}
            <CtaButton label="Volver" variant="dark" onPress={() => setPickingAuthor(null)} />
          </>
        ) : (
          <>
            {access.canCreatePost ? (
              <CtaButton label="Crear publicación" variant="light" onPress={handleCreatePost} />
            ) : null}

            {access.canCreateSong ? (
              <CtaButton label="Publicar canción" variant="light" onPress={handleCreateSong} />
            ) : null}

            {access.canCreateEvent ? (
              <CtaButton label="Crear evento" variant="light" onPress={handleCreateEvent} />
            ) : null}
          </>
        )}
      </View>
    </GradientSheet>
  );
}

const styles = StyleSheet.create({
  options: { gap: 12 },
});
