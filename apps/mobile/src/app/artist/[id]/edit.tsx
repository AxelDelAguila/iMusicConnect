import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GenrePicker } from '@/components/GenrePicker';
import { normalizeGenres } from '@/constants/music-genres';
import { useArtistGenres, useUpdateArtistGenres } from '@/features/artists/api/update-artist-genres';
import { toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';

/** Edición de las etiquetas de género de una artista; el guardado se hace con RLS. */
export default function EditArtistGenresScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useArtistGenres(id);
  const update = useUpdateArtistGenres(id);
  const [draft, setDraft] = useState<string[]>([]);

  // El borrador parte de los géneros guardados; no se envía nada hasta "Guardar".
  useEffect(() => {
    if (data) setDraft(data.genres);
  }, [data]);

  const selected = normalizeGenres(draft);
  const changed = data ? selected.join('|') !== normalizeGenres(data.genres).join('|') : false;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Géneros de {data?.name ?? 'la artista'}</Text>
        <Text style={styles.hint}>Elige hasta 8 géneros. Se usarán en los filtros de búsqueda.</Text>

        {isLoading && <ActivityIndicator />}
        {error && (
          <Pressable onPress={() => void refetch()} accessibilityRole="button">
            <Text style={styles.error}>No se pudo cargar el perfil. Toca para reintentar.</Text>
          </Pressable>
        )}

        {data && (
          <>
            <GenrePicker value={draft} onChange={setDraft} disabled={update.isPending} />
            {update.isError && <Text style={styles.error}>{toUserMessage(update.error)}</Text>}
            <Button
              title="Guardar géneros"
              color={colors.accent}
              disabled={update.isPending || !changed}
              onPress={() => update.mutate(selected, { onSuccess: () => router.back() })}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  hint: { fontSize: 14, color: colors.textMuted },
  error: { color: colors.error },
});
