import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { ArtistBioAndMedia } from '@/features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '@/features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '@/features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '@/features/artists/components/ArtistsActionBar';
import { toArtistProfileHeaderProps } from '@/features/artists/mappers/artistProfileMapper';
import { useArtistProfile } from '@/features/artists/hooks/useArtistProfile';
import { colors } from '@/theme/colors';

// Pantalla de "Usuario visualiza perfil de artista", alimentada por el servicio de Supabase.
// La entrada de desarrollo con datos de prueba sigue en src/app/index.tsx.
export default function ArtistProfileScreen() {
  // El id llega por la ruta: /artists/<uuid>
  const params = useLocalSearchParams<{ id?: string }>();
  const artistId = typeof params.id === 'string' ? params.id : undefined;

  const { artist, isLoading, error, refetch } = useArtistProfile(artistId);

  // Cargando: pantalla entera con spinner
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  // El service lanza Error con mensajes legibles (perfil no existe, fallo de red...)
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error.message}</Text>
        <Pressable style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  // Transitorio: sin id (la ruta se resuelve justo después de montar)
  if (!artist) {
    return null;
  }

  const headerProps = toArtistProfileHeaderProps(artist);

  return (
    <View style={styles.container}>
      {/* Parte que se desplaza */}
      <ScrollView contentContainerStyle={styles.content}>
        <ArtistProfileHeader {...headerProps} onBack={() => router.back()} />
        <ArtistBioAndMedia bio={artist.bio} />
        {/* Eventos fuera de alcance en esta iteración: con lista vacía se
            ejercita el estado "no tiene eventos próximos" (PA) */}
        <ArtistEventsTabs events={[]} />
      </ScrollView>

      {/* Fija en la parte inferior */}
      <ArtistsActionBar artistName={headerProps.name} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
  },
  errorText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  retryButton: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
});
