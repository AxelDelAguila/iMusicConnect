import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ArtistAvatarTile } from './ArtistAvatarTile';

export const ARTIST_GRID_COLUMNS = 3;

export type GridArtist = { id: string; name: string; avatarUrl: string | null };

// Completa la última fila con huecos vacíos (null) para que sus casillas no se ensanchen
export function padToColumns<T>(items: T[]): (T | null)[] {
  const missing = (ARTIST_GRID_COLUMNS - (items.length % ARTIST_GRID_COLUMNS)) % ARTIST_GRID_COLUMNS;
  return [...items, ...Array<null>(missing).fill(null)];
}

// «grid artistas» del diseño: tres columnas de foto redonda y nombre; cada una abre su perfil.
// Para listas cortas dentro de un ScrollView (p. ej. el cartel de un evento).
// onOpen se llama antes de abrir el perfil (p. ej. para cerrar la ventana donde está la cuadrícula).
export function ArtistGrid({ artists, onOpen }: { artists: GridArtist[]; onOpen?: () => void }) {
  const cells = padToColumns(artists);
  const rows = Array.from({ length: cells.length / ARTIST_GRID_COLUMNS }, (_, i) =>
    cells.slice(i * ARTIST_GRID_COLUMNS, (i + 1) * ARTIST_GRID_COLUMNS),
  );

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((artist, index) =>
            artist ? (
              <ArtistAvatarTile
                key={artist.id}
                name={artist.name}
                avatarUrl={artist.avatarUrl}
                onPress={() => {
                  onOpen?.();
                  router.push({ pathname: '/artists/[id]', params: { id: artist.id } });
                }}
              />
            ) : (
              <View key={`hueco-${index}`} style={styles.empty} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 24 },
  row: { flexDirection: 'row', gap: 24 },
  empty: { flex: 1 },
});
