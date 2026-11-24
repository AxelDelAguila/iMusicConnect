import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import type { MyArtist } from '@/features/artists/api/get-my-artists';
import type { UserAccess } from '@/features/auth/hooks/use-user-role';

interface Props {
  visible: boolean;
  access: UserAccess;
  onClose: () => void;
}

// Selector del botón "+" (ventana con degradado del diseño): crear publicación o evento según el rol.
// Si gestiona varios artistas, primero elige con cuál publicar.
export function CreateContentSheet({ visible, access, onClose }: Props) {
  const [pickingArtist, setPickingArtist] = useState(false);

  function close() {
    setPickingArtist(false);
    onClose();
  }

  function goToNewPost(artist: MyArtist) {
    close();
    router.push({ pathname: '/artist/[id]/new-post', params: { id: artist.id } });
  }

  function handleCreatePost() {
    const [first] = access.artists;
    if (access.artists.length === 1 && first) goToNewPost(first);
    else setPickingArtist(true);
  }

  function handleCreateEvent() {
    close();
    router.push('/events/new');
  }

  return (
    <GradientSheet visible={visible} title={pickingArtist ? '¿Con qué artista?' : 'Crear'} onClose={close}>
      <View style={styles.options}>
        {pickingArtist ? (
          <>
            {access.artists.map((artist) => (
              <CtaButton key={artist.id} label={artist.name} variant="light" onPress={() => goToNewPost(artist)} />
            ))}
            <CtaButton label="Volver" variant="dark" onPress={() => setPickingArtist(false)} />
          </>
        ) : (
          <>
            {access.canCreatePost ? (
              <CtaButton label="Crear publicación" variant="light" onPress={handleCreatePost} />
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
