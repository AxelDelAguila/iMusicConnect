import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ArtistAvatarTile } from '@/features/artists/components/ArtistAvatarTile';

import type { FollowedArtist } from '../api/get-followed-artists';

const TILE_WIDTH = 96;

// Fila deslizable con los artistas que sigues (PA Ver las artistas seguidas): foto y nombre,
// y cada uno abre su perfil. No está en el diseño: va encima del feed de «Siguiendo».
export function FollowedArtistsStrip({ artists }: { artists: FollowedArtist[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
    >
      {artists.map((artist) => (
        <View key={artist.id} style={styles.tile}>
          <ArtistAvatarTile
            name={artist.name}
            avatarUrl={artist.avatar_url}
            onPress={() => router.push({ pathname: '/artists/[id]', params: { id: artist.id } })}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Llega hasta los bordes de la pantalla
  bleed: { marginHorizontal: -16 },
  row: { paddingHorizontal: 16, gap: 8 },
  tile: { width: TILE_WIDTH },
});
