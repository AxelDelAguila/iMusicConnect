import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { SearchIcon } from '@/components/icons/UiIcons';
import { usePlaceSearch, type Place } from '@/hooks/usePlaceSearch';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import type { Coordinates } from '../types';

interface Props {
  onSelectPlace: (place: Place) => void;
  /** Ubicación del usuario: las sugerencias cercanas salen primero. */
  near?: Coordinates;
}

const MIN_QUERY_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 350;

// «buscar ciudad» del diseño: pastilla blanca que, al escribir, se despliega con las sugerencias
// («buscador mapa»). Flota sobre el contenido de debajo.
export function PlaceSearchBar({ onSelectPlace, near }: Props) {
  const [query, setQuery] = useState('');
  const { results, state, search, clear } = usePlaceSearch();
  const open = query.trim().length >= MIN_QUERY_LENGTH;

  // Sugerencias mientras se escribe: espera a que el usuario pare un momento
  // para no lanzar una búsqueda por cada tecla.
  useEffect(() => {
    if (!open) {
      clear();
      return;
    }
    const timer = setTimeout(() => void search(query, near), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [open, query, near, search, clear]);

  function select(place: Place) {
    setQuery('');
    clear();
    Keyboard.dismiss();
    onSelectPlace(place);
  }

  return (
    <View style={styles.anchor}>
      <View style={[styles.box, open && styles.boxOpen]}>
        <View style={styles.inputRow}>
          <TextInput
            style={[typography.bodyLarge, styles.input]}
            value={query}
            onChangeText={setQuery}
            placeholder="Busca una ciudad"
            placeholderTextColor={colors.ink}
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => void search(query, near)}
            accessibilityLabel="Busca una ciudad"
          />
          <SearchIcon />
        </View>

        {open ? (
          <View style={styles.options}>
            {state === 'loading' && results.length === 0 ? <ActivityIndicator color={colors.ink} /> : null}
            {state === 'error' ? (
              <Text style={typography.bodyLarge}>No se pudo buscar. Revisa tu conexión.</Text>
            ) : null}
            {state === 'done' && results.length === 0 ? (
              <Text style={typography.bodyLarge}>Sin resultados para «{query.trim()}».</Text>
            ) : null}
            {results.map((place, index) => (
              <Pressable
                key={`${place.coords.latitude},${place.coords.longitude},${index}`}
                onPress={() => select(place)}
                accessibilityRole="button"
              >
                <Text style={typography.bodyLarge} numberOfLines={1}>
                  {place.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const PILL_HEIGHT = 40;

const styles = StyleSheet.create({
  // Ocupa solo la altura de la pastilla; el desplegable se superpone a lo que hay debajo
  anchor: {
    height: PILL_HEIGHT,
    zIndex: 10,
  },
  box: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    minHeight: PILL_HEIGHT,
    borderRadius: 100,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
  },
  // «busqueda»: tarjeta de esquinas 20 con «sombra flotante»
  boxOpen: {
    borderRadius: 20,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  inputRow: {
    height: PILL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
  },
  options: {
    gap: 16,
    paddingTop: 2,
  },
});
