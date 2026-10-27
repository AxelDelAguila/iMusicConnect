import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Toast } from '@/components/Toast';
import { ArtistBioAndMedia } from '@/features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '@/features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '@/features/artists/components/ArtistProfileHeader';
import type { ArtistProfileHeaderProps } from '@/features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '@/features/artists/components/ArtistsActionBar';
import { useArtistProfile } from '@/features/artists/hooks/useArtistProfile';
import { toArtistProfileHeaderProps } from '@/features/artists/mappers/artistProfileMapper';
import { findMockArtist } from '@/features/artists/mocks/mockArtists';
import type { ArtistEvent } from '@/features/artists/types';
import { useFollows } from '@/features/follows/FollowsContext';
import { colors } from '@/theme/colors';

// Pantalla de "Usuario visualiza perfil de artista". La ruta es /artists/<id>
// (con Supabase llega un UUID; con datos de prueba, slugs como marta-rivas).
//
// ── Doble vía de datos, elegida con el flag de abajo ──
//   - false → Supabase: useArtistProfile → artistsService (UT Visualizar perfil).
//     La consulta puede tardar (isLoading) o fallar (error con "Reintentar").
//   - true  → datos de prueba: síncronos, para desarrollar la UT Seguir artista
//     sin BD. findMockArtist resuelve al instante el slug de la ruta.
// Ambas vías comparten esta misma pantalla, el estado de seguimiento
// (FollowsContext) y la UI de seguir: toast con "Deshacer" y confirmación
// para dejar de seguir. Cuando el estado de siguiendo venga ya del servidor
// (DTO isFollowing / stats.followersCount), se podrá retirar esta vía de mocks.
const USE_MOCKS = false;

export default function ArtistProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  // Qué artistas sigue el usuario: compartido con "Cerca de mí" y "Siguiendo"
  const { isFollowing, follow, unfollow } = useFollows();
  const [toastVisible, setToastVisible] = useState(false);
  const [confirmUnfollowVisible, setConfirmUnfollowVisible] = useState(false);

  // ── Datos del artista según la vía activa ──
  // En modo mocks el hook recibe undefined: así no se dispara ninguna
  // petición a Supabase (el hook corta y devuelve estados vacíos).
  const mockArtist = USE_MOCKS && id ? findMockArtist(id) : null;
  const { artist: dto, isLoading, error, refetch } = useArtistProfile(
    mockArtist ? undefined : id,
  );

  const following = id ? isFollowing(id) : false;

  // El botón cambia al instante, sin recargar el perfil (PA Seguir desde su perfil)
  function handleFollow() {
    if (id) follow(id);
    setToastVisible(true);
  }

  // Seguir directamente; dejar de seguir pide confirmación (PA Dejar de seguir)
  function handleToggleFollow() {
    if (following) {
      setToastVisible(false);
      setConfirmUnfollowVisible(true);
    } else {
      handleFollow();
    }
  }

  function handleConfirmUnfollow() {
    if (id) unfollow(id);
    setConfirmUnfollowVisible(false);
  }

  function handleUndo() {
    if (id) unfollow(id);
    setToastVisible(false);
  }

  // Render común a las dos vías: solo cambian la cabecera, la bio y los eventos.
  // No es un componente: función que devuelve JSX para no remontar el contenido.
  function renderProfile(headerProps: ArtistProfileHeaderProps, bio: string | null, events: ArtistEvent[]) {
    const artistName = headerProps.name;

    return (
      <View style={styles.container}>
        {/* Parte que se desplaza */}
        <ScrollView contentContainerStyle={styles.content}>
          <ArtistProfileHeader
            {...headerProps}
            isFollowing={following}
            onToggleFollow={handleToggleFollow}
            onBack={() => router.back()}
          />
          <ArtistBioAndMedia bio={bio} />
          <ArtistEventsTabs
            events={events}
            // Solo en la vía de prueba la lista vacía ofrece seguir al artista
            // (decisión de la UT Seguir). Con Supabase se ejercita el estado
            // "no tiene eventos próximos" de la UT Visualizar perfil.
            isFollowing={mockArtist ? following : undefined}
            onFollow={mockArtist ? handleFollow : undefined}
          />
        </ScrollView>

        <View style={styles.toastContainer}>
          <Toast
            visible={toastVisible}
            message={`Ahora sigues a ${artistName}. Te avisaremos de sus nuevos conciertos.`}
            actionLabel="Deshacer"
            onAction={handleUndo}
            onHide={() => setToastVisible(false)}
          />
        </View>

        {/* Barra fija en la parte inferior */}
        <ArtistsActionBar artistName={artistName} />

        <ConfirmSheet
          visible={confirmUnfollowVisible}
          title={`¿Dejar de seguir a ${artistName}?`}
          message="Dejarás de recibir avisos de sus nuevos conciertos."
          confirmLabel="Dejar de seguir"
          onConfirm={handleConfirmUnfollow}
          onCancel={() => setConfirmUnfollowVisible(false)}
        />
        <StatusBar style="dark" />
      </View>
    );
  }

  // ── Vía de datos de prueba ──
  if (mockArtist) {
    if (!mockArtist.isAvailable) {
      // Provisional: la pantalla completa de "perfil no disponible" es parte de la UT del perfil
      return (
        <View style={styles.unavailable}>
          <Text style={styles.unavailableText}>Este perfil no está disponible</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.unavailableLink}>Volver</Text>
          </Pressable>
          <StatusBar style="dark" />
        </View>
      );
    }

    return renderProfile(
      {
        ...mockArtist,
        // El usuario actual no está incluido en followersCount de los datos de prueba
        followersCount: (mockArtist.followersCount ?? 0) + (following ? 1 : 0),
      },
      mockArtist.bio,
      mockArtist.events,
    );
  }

  // ── Vía Supabase: estados de carga y error ──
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
  if (!dto) {
    return null;
  }

  return renderProfile(
    {
      ...toArtistProfileHeaderProps(dto),
      // El seguimiento aún viene del contexto local, hasta conectar el PA
      // de seguimiento con el servidor (el DTO ya reserva isFollowing).
      isFollowing: following,
    },
    dto.bio,
    [], // Eventos fuera de alcance en esta iteración: con lista vacía se
    // ejercita el estado "no tiene eventos próximos" (PA). El DTO aún no
    // trae la agenda; llegará con la UT de eventos del artista.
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
  // Flota encima del contenido, justo por encima de la barra inferior
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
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
  unavailable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.background,
  },
  unavailableText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  unavailableLink: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
});
