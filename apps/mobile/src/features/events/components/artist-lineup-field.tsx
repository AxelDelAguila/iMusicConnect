import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useSearchArtists, type ArtistOption } from '../api/search-artists';
import { MAX_EXTRA_ARTISTS } from '../schemas/create-event';
import { SearchList } from './search-list';

export type LineupArtist = { id: string; name: string };

type Props = {
  // Principal: editable solo si organiza una sala
  main: LineupArtist | null;
  mainEditable: boolean;
  onChangeMain: (artist: LineupArtist | null) => void;
  extras: LineupArtist[];
  onChangeExtras: (artists: LineupArtist[]) => void;
  error?: string;
  disabled?: boolean;
};

const toItem = (a: ArtistOption) => ({ id: a.id, title: a.name, subtitle: a.city });

export function ArtistLineupField({ main, mainEditable, onChangeMain, extras, onChangeExtras, error, disabled }: Props) {
  const takenIds = [...(main ? [main.id] : []), ...extras.map((a) => a.id)];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Artista principal{mainEditable ? ' (opcional)' : ''}</Text>
      {main ? (
        <View style={styles.row}>
          <Text>🎤 {main.name}</Text>
          {mainEditable && (
            <Pressable disabled={disabled} onPress={() => onChangeMain(null)}>
              <Text style={styles.remove}>Quitar</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <SearchList<ArtistOption>
          placeholder="Buscar artista principal…"
          useSearch={useSearchArtists}
          toItem={toItem}
          excludeIds={takenIds}
          onSelect={(a) => onChangeMain({ id: a.id, name: a.name })}
          disabled={disabled}
        />
      )}

      <Text style={styles.label}>Artistas adicionales ({extras.length}/{MAX_EXTRA_ARTISTS})</Text>
      {extras.map((a, i) => (
        <View key={a.id} style={styles.row}>
          <Text>{i + 1}. {a.name}</Text>
          <Pressable disabled={disabled} onPress={() => onChangeExtras(extras.filter((x) => x.id !== a.id))}>
            <Text style={styles.remove}>Quitar</Text>
          </Pressable>
        </View>
      ))}
      {extras.length < MAX_EXTRA_ARTISTS && (
        <SearchList<ArtistOption>
          placeholder="Añadir artista…"
          useSearch={useSearchArtists}
          toItem={toItem}
          excludeIds={takenIds}
          onSelect={(a) => onChangeExtras([...extras, { id: a.id, name: a.name }])}
          disabled={disabled}
        />
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  remove: { color: '#c00' },
  error: { color: '#c00' },
});
