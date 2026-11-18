import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Toast, type ToastMessage } from '@/components/Toast';
import { DEFAULT_RADIUS_KM } from '@/features/discovery/constants';
import { useMapPoints } from '@/features/discovery/hooks/useMapPoints';
import type { Coordinates, MapPoint } from '@/features/discovery/types';
import { ArtistFollowCard } from '@/features/follows/components/ArtistFollowCard';
import { useFollows } from '@/features/follows/FollowsContext';
import { useLocation } from '@/hooks/useLocation';
import { colors } from '@/theme/colors';

// Distancia aproximada, nunca la ubicación exacta: "a unos 3 km"
function formatDistance(km: number): string {
  return `a unos ${Math.max(1, Math.round(km))} km`;
}

// "Cerca de mí": artistas de Supabase dentro del radio, de la más cercana a la más lejana.
// Necesita la ubicación del usuario: mientras llega se muestra la carga.
export default function NearbyScreen() {
  const location = useLocation();

  // Permiso denegado, ubicación desactivada o error: esperar no lo arregla, se pide activarla
  if (location.status === 'denied' || location.status === 'disabled' || location.status === 'error') {
    return (
      <NearbyLayout subtitle={`Radio ${DEFAULT_RADIUS_KM} km`}>
        <View style={styles.message}>
          <Text style={styles.messageText}>Activa la ubicación para ver artistas cerca de ti.</Text>
          <Pressable onPress={() => void location.retry()}>
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      </NearbyLayout>
    );
  }

  if (!location.coords) {
    return (
      <NearbyLayout subtitle={`Radio ${DEFAULT_RADIUS_KM} km`}>
        <ActivityIndicator style={styles.message} color={colors.accent} />
      </NearbyLayout>
    );
  }

  return <NearbyArtists center={location.coords} />;
}

// Título y subtítulo comunes a todos los estados de la pantalla
function NearbyLayout({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[styles.header, styles.headerAlone]}>
        <Text style={styles.title}>Cerca de mí</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {children}
    </SafeAreaView>
  );
}

// La lista solo existe cuando ya hay ubicación: así no se busca alrededor de un punto inventado.
// Reutiliza la consulta del mapa (nearby_map_points).
function NearbyArtists({ center }: { center: Coordinates }) {
  const { points, status, refetch } = useMapPoints(center, DEFAULT_RADIUS_KM, 'all');
  const { isFollowing, follow, unfollow } = useFollows();
  // Artista que se va a dejar de seguir (null = panel cerrado)
  const [artistToUnfollow, setArtistToUnfollow] = useState<MapPoint | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // La consulta devuelve artistas y eventos ya ordenados por distancia: aquí solo artistas
  const artists = points.filter((point) => point.kind === 'artist');
  const isLoading = status === 'loading' && artists.length === 0;

  // La tarjeta pasa a "Siguiendo" al instante (PA Seguir desde resultados o un evento)
  async function handleFollow(artist: MapPoint) {
    setToast(null);
    const result = await follow(artist.entityId);
    if (result === 'needs-login') {
      router.push('/login');
    } else if (result === 'error') {
      // El botón ya ha vuelto a "Seguir" (PA Error al seguir)
      setToast({
        message: `No se ha podido seguir a ${artist.name}.`,
        actionLabel: 'Reintentar',
        onAction: () => void handleFollow(artist),
        variant: 'error',
      });
    }
  }

  async function handleUnfollow(artist: MapPoint) {
    setToast(null);
    const result = await unfollow(artist.entityId);
    if (result === 'error') {
      setToast({
        message: `No se ha podido dejar de seguir a ${artist.name}.`,
        actionLabel: 'Reintentar',
        onAction: () => void handleUnfollow(artist),
        variant: 'error',
      });
    }
  }

  // Seguir directamente; para dejar de seguir se pide confirmación (PA Dejar de seguir)
  function handleToggleFollow(artist: MapPoint) {
    if (isFollowing(artist.entityId)) {
      setArtistToUnfollow(artist);
    } else {
      void handleFollow(artist);
    }
  }

  function handleConfirmUnfollow() {
    if (artistToUnfollow) {
      void handleUnfollow(artistToUnfollow);
    }
    setArtistToUnfollow(null);
  }

  function renderEmpty() {
    if (isLoading) {
      return <ActivityIndicator style={styles.message} color={colors.accent} />;
    }
    if (status === 'error') {
      return (
        <View style={styles.message}>
          <Text style={styles.messageText}>No se han podido cargar los artistas cercanos.</Text>
          <Pressable onPress={refetch}>
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      );
    }
    return <Text style={[styles.message, styles.messageText]}>No hay artistas en este radio.</Text>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={isLoading ? [] : artists}
        keyExtractor={(artist) => artist.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Cerca de mí</Text>
            <Text style={styles.subtitle}>
              Radio {DEFAULT_RADIUS_KM} km
              {isLoading || status === 'error'
                ? ''
                : ` · ${artists.length} ${artists.length === 1 ? 'artista' : 'artistas'}`}
            </Text>
          </View>
        }
        ListEmptyComponent={renderEmpty()}
        renderItem={({ item }) => (
          <ArtistFollowCard
            name={item.name}
            info={[item.subtitle, formatDistance(item.distanceKm)].filter(Boolean).join(' · ')}
            isFollowing={isFollowing(item.entityId)}
            onToggleFollow={() => handleToggleFollow(item)}
            onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.entityId } })}
          />
        )}
      />

      <View style={styles.toastContainer}>
        <Toast
          visible={toast !== null}
          message={toast?.message ?? ''}
          actionLabel={toast?.actionLabel}
          onAction={toast?.onAction}
          variant={toast?.variant}
          onHide={() => setToast(null)}
        />
      </View>

      <ConfirmSheet
        visible={artistToUnfollow !== null}
        title={`¿Dejar de seguir a ${artistToUnfollow?.name ?? ''}?`}
        message="Dejarás de recibir avisos de sus nuevos conciertos."
        confirmLabel="Dejar de seguir"
        onConfirm={handleConfirmUnfollow}
        onCancel={() => setArtistToUnfollow(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: 20,
    gap: 10,
  },
  header: {
    gap: 4,
    marginBottom: 6,
  },
  headerAlone: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
  message: {
    marginTop: 32,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  messageText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  link: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
  // Flota encima de la lista, justo por encima de la barra de pestañas
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
});
