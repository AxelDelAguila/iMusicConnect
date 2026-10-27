import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useSearchVenues, type VenueOption } from '../api/search-venues';
import { SearchList } from './search-list';

type Selected = { id: string; name: string } | null;

type Props = {
  // Si organiza una sala, el lugar es fijo
  fixedVenueName?: string;
  selected: Selected;
  onSelect: (venue: Selected) => void;
  venueName: string;
  address: string;
  onChangeVenueName: (v: string) => void;
  onChangeAddress: (v: string) => void;
  error?: string;
  disabled?: boolean;
};

type Mode = 'registered' | 'manual';

export function VenueField({
  fixedVenueName, selected, onSelect, venueName, address,
  onChangeVenueName, onChangeAddress, error, disabled,
}: Props) {
  const [mode, setMode] = useState<Mode>('registered');

  if (fixedVenueName) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>Lugar</Text>
        <Text>🏛️ {fixedVenueName}</Text>
      </View>
    );
  }

  const switchMode = (next: Mode) => {
    setMode(next);
    // Al cambiar de modo se limpia el otro para no enviar datos mezclados
    if (next === 'manual') onSelect(null);
    else { onChangeVenueName(''); onChangeAddress(''); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Lugar</Text>

      <View style={styles.tabs}>
        {(['registered', 'manual'] as const).map((m) => (
          <Pressable key={m} disabled={disabled} onPress={() => switchMode(m)} style={[styles.tab, mode === m && styles.tabActive]}>
            <Text style={mode === m && styles.tabTextActive}>{m === 'registered' ? 'Sala registrada' : 'Otra dirección'}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'registered' &&
        (selected ? (
          <View style={styles.selected}>
            <Text>🏛️ {selected.name}</Text>
            <Pressable disabled={disabled} onPress={() => onSelect(null)}>
              <Text style={styles.change}>Cambiar</Text>
            </Pressable>
          </View>
        ) : (
          <SearchList<VenueOption>
            placeholder="Buscar sala…"
            useSearch={useSearchVenues}
            toItem={(v) => ({ id: v.id, title: v.name, subtitle: [v.address, v.city].filter(Boolean).join(', ') })}
            onSelect={(v) => onSelect({ id: v.id, name: v.name })}
            disabled={disabled}
          />
        ))}

      {mode === 'manual' && (
        <>
          <TextInput style={styles.input} placeholder="Nombre del lugar" value={venueName} onChangeText={onChangeVenueName} editable={!disabled} />
          <TextInput style={styles.input} placeholder="Dirección" value={address} onChangeText={onChangeAddress} editable={!disabled} />
          <Text style={styles.hint}>Sin sala registrada el evento no aparecerá en el mapa.</Text>
        </>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontWeight: '600' },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: '#ccc' },
  tabActive: { backgroundColor: '#111', borderColor: '#111' },
  tabTextActive: { color: '#fff' },
  selected: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  change: { color: '#0a7' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  hint: { color: '#777', fontSize: 12 },
  error: { color: '#c00' },
});
