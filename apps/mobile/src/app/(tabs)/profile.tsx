import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { ArtistProfileContent } from '@/features/artists/components/ArtistProfileContent';
import { useArtistPage } from '@/features/artists/hooks/useArtistPage';
import { useSession } from '@/features/auth/api/use-session';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { useMyProfile } from '@/features/profile/api/use-my-profile';
import { ListenerProfile } from '@/features/profile/components/ListenerProfile';
import { SettingsSheet } from '@/features/profile/components/SettingsSheet';
import { VenueContentTabs } from '@/features/venues/components/VenueContentTabs';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// Perfil propio (diseño final):
// - ARTISTA: su perfil de artista («PERFIL USUARIO ARTISTA»), sin «⋮» ni «+» flotante
//   (crear contenido ya está en la barra). Si tiene varios artistas, el primero.
// - USUARIO y SALA: «PERFIL USUARIO OYENTE». La SALA añade debajo publicaciones y valoraciones recibidas.
// Arriba a la derecha, el engranaje abre «Ajustes»: tu correo, editar perfil y cerrar sesión.
export default function ProfileScreen() {
  const { session } = useSession();
  const access = useUserRole();
  const tabBarSpace = useTabBarSpace();
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toda la app requiere sesión (app/_layout.tsx): sin ella no se llega aquí
  if (!session || access.isLoading) {
    return (
      <ScreenBackground style={styles.center}>
        <ActivityIndicator size="large" color={colors.ink} />
      </ScreenBackground>
    );
  }

  const userId = session.user.id;
  const ownArtist = access.role === 'ARTISTA' ? access.artists[0] : undefined;
  // Sala: bajo sus datos, sus publicaciones y valoraciones (si gestiona varias, la primera).
  // No se mira role === 'SALA': quien gestiona una sala puede publicar y roles.ts lo cuenta como ARTISTA.
  const ownVenue = ownArtist ? undefined : access.venues[0];
  // «Editar perfil» de Ajustes: el artista solo si es owner/admin; el usuario y la sala, su perfil de usuario
  const onEdit = ownArtist
    ? ownArtist.role === 'owner' || ownArtist.role === 'admin'
      ? () => router.push({ pathname: '/profile/edit', params: { type: 'artist', id: ownArtist.id } })
      : undefined
    : () => router.push({ pathname: '/profile/edit', params: { type: 'user', id: userId } });
  const openSettings = () => setSettingsOpen(true);

  return (
    <ScreenBackground>
      {ownArtist ? (
        <ScrollView contentContainerStyle={[styles.artistContent, { paddingBottom: tabBarSpace }]}>
          <OwnArtistProfile
            artistId={ownArtist.id}
            onOpenSettings={openSettings}
            // «Opciones» (contrataciones): solo quien gestiona el artista (owner/admin)
            showBookingOptions={ownArtist.role === 'owner' || ownArtist.role === 'admin'}
          />
        </ScrollView>
      ) : (
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ScrollView contentContainerStyle={[styles.padded, styles.listenerContent, { paddingBottom: tabBarSpace }]}>
            <ListenerWithData userId={userId} onOpenSettings={openSettings} />
            {ownVenue ? <VenueContentTabs venueId={ownVenue.id} canDelete /> : null}
          </ScrollView>
        </SafeAreaView>
      )}
      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        email={session.user.email}
        onEdit={onEdit}
      />
    </ScreenBackground>
  );
}

function ListenerWithData({ userId, onOpenSettings }: { userId: string; onOpenSettings: () => void }) {
  const profile = useMyProfile(userId);
  return <ListenerProfile profile={profile.data} onOpenSettings={onOpenSettings} />;
}

function OwnArtistProfile({
  artistId,
  onOpenSettings,
  showBookingOptions = false,
}: {
  artistId: string;
  onOpenSettings: () => void;
  showBookingOptions?: boolean;
}) {
  const { detail, status, retry, refresh } = useArtistPage(artistId);

  // Al volver a la pestaña (p. ej. tras «Editar perfil») se recargan los datos sin parpadeo
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      refresh();
    }, [refresh]),
  );

  if (status === 'loading') return <ActivityIndicator style={styles.loader} color={colors.ink} />;
  if (!detail) {
    return (
      <SafeAreaView edges={['top']} style={styles.padded}>
        <Pressable onPress={retry} accessibilityRole="button">
          <Text style={typography.bodyLarge}>No se ha podido cargar tu perfil de artista. Toca para reintentar.</Text>
        </Pressable>
      </SafeAreaView>
    );
  }
  return (
    <ArtistProfileContent
      artistId={artistId}
      detail={detail}
      canDeleteContent
      showFollowing
      linkToPublicProfile
      onOpenSettings={onOpenSettings}
      showBookingOptions={showBookingOptions}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  padded: { paddingHorizontal: 16 },
  artistContent: { gap: 32 },
  listenerContent: { paddingTop: 64, gap: 40 },
  loader: { marginTop: 120 },
});
