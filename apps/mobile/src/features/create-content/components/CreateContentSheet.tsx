import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MyArtist } from '@/features/artists/api/get-my-artists';
import type { UserAccess } from '@/features/auth/hooks/use-user-role';
import { colors } from '@/theme/colors';

interface Props {
  visible: boolean;
  access: UserAccess;
  onClose: () => void;
}

// Selector del botón "+": crear publicación o evento según el rol.
// Si gestiona varios artistas, primero elige con cuál publicar.
export function CreateContentSheet({ visible, access, onClose }: Props) {
  const insets = useSafeAreaInsets();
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
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Cerrar" />

      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={styles.handle} />

        {pickingArtist ? (
          <>
            <Text style={styles.title}>¿Con qué artista publicas?</Text>
            {access.artists.map((artist) => (
              <Option key={artist.id} label={artist.name} onPress={() => goToNewPost(artist)} />
            ))}
            <Pressable style={styles.cancel} onPress={() => setPickingArtist(false)}>
              <Text style={styles.cancelText}>Volver</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.title}>Crear</Text>
            {access.canCreatePost ? (
              <Option label="Crear publicación" onPress={handleCreatePost} />
            ) : null}
            {access.canCreateEvent ? (
              <Option label="Crear evento" onPress={handleCreateEvent} />
            ) : null}
            <Pressable style={styles.cancel} onPress={close}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
          </>
        )}
      </View>
    </Modal>
  );
}

function Option({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.option} onPress={onPress} accessibilityRole="button">
      <Text style={styles.optionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  option: {
    backgroundColor: colors.chip,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  cancel: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
});
