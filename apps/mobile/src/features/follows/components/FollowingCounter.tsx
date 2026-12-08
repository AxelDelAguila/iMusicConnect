import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { GradientSheet } from '@/components/ui/GradientSheet';
import { ArtistGrid } from '@/features/artists/components/ArtistGrid';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useFollowedArtists } from '../api/get-followed-artists';
import { useFollows } from '../FollowsContext';

// «Siguiendo» centrado bajo el nombre del perfil propio, con el número de artistas que sigues.
// Al tocarlo se abre una ventana con sus fotos y nombres en cuadrícula, como «Artistas» en «Cerca de mí».
export function FollowingCounter() {
  const [open, setOpen] = useState(false);
  const { followedIds, isLoading: followsLoading } = useFollows();
  const followed = useFollowedArtists(followedIds);
  // Ya cargados, cuentan los perfiles que existen (los eliminados no salen en la ventana)
  const count = followed.data?.length ?? followedIds.length;
  const loading = followsLoading || (followed.isLoading && followedIds.length > 0);

  return (
    <>
      <Pressable
        style={styles.counter}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={loading ? 'Siguiendo' : `Siguiendo a ${count} ${count === 1 ? 'artista' : 'artistas'}`}
      >
        <Text style={typography.bodyMedium}>Siguiendo</Text>
        {loading ? (
          <ActivityIndicator color={colors.ink} />
        ) : (
          <Text style={typography.heading3}>{count}</Text>
        )}
      </Pressable>

      <GradientSheet visible={open} title="Siguiendo" onClose={() => setOpen(false)}>
        {loading ? (
          <ActivityIndicator color={colors.ink} />
        ) : followed.isError ? (
          <Pressable onPress={() => void followed.refetch()} accessibilityRole="button">
            <Text style={typography.bodyLarge}>No se han podido cargar los artistas. Toca para reintentar.</Text>
          </Pressable>
        ) : count === 0 ? (
          <Text style={typography.bodyLarge}>Aún no sigues a ningún artista.</Text>
        ) : (
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <ArtistGrid
              artists={(followed.data ?? []).map((artist) => ({
                id: artist.id,
                name: artist.name,
                avatarUrl: artist.avatar_url,
              }))}
              onOpen={() => setOpen(false)}
            />
          </ScrollView>
        )}
      </GradientSheet>
    </>
  );
}

const styles = StyleSheet.create({
  counter: { alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 4 },
  // Dentro de la ventana (máx. 85 % de alto): la lista se desplaza si no cabe
  scroll: { flexGrow: 0, flexShrink: 1 },
});
