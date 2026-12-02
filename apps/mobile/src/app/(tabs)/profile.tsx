import { Link, type Href } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { CtaButton } from '@/components/ui/CtaButton';
import { ArtistProfileContent } from '@/features/artists/components/ArtistProfileContent';
import { useArtistPage } from '@/features/artists/hooks/useArtistPage';
import { signOut } from '@/features/auth/api/sign-in';
import { useSession } from '@/features/auth/api/use-session';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { useMyProfile } from '@/features/profile/api/use-my-profile';
import { ListenerProfile } from '@/features/profile/components/ListenerProfile';
import { ProfileField } from '@/features/profile/components/ProfileField';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// Perfil propio (diseño final):
// - ARTISTA: su perfil de artista («PERFIL USUARIO ARTISTA») sin editar, «⋮» ni «+» flotante
//   (crear contenido ya está en la barra). Si tiene varios artistas, el primero.
// - USUARIO y SALA: «PERFIL USUARIO OYENTE».
// Al final, accesos de creación (de main) y «Cerrar sesión».
export default function ProfileScreen() {
  const { session } = useSession();
  const access = useUserRole();
  const tabBarSpace = useTabBarSpace();

  // Toda la app requiere sesión (app/_layout.tsx): sin ella no se llega aquí
  if (!session || access.isLoading) {
    return (
      <ScreenBackground style={styles.center}>
        <ActivityIndicator size="large" color={colors.ink} />
      </ScreenBackground>
    );
  }

  const email = session.user.email;
  const ownArtist = access.role === 'ARTISTA' ? access.artists[0] : undefined;

  return (
    <ScreenBackground>
      {ownArtist ? (
        <ScrollView contentContainerStyle={[styles.artistContent, { paddingBottom: tabBarSpace }]}>
          <OwnArtistProfile artistId={ownArtist.id} />
          <View style={styles.padded}>
            {email ? <ProfileField label="Correo" value={email} muted /> : null}
            <View style={styles.actions}>
              <Link href={`/artist/${ownArtist.id}/new-post` as Href}>
                <Text style={styles.link}>Nueva publicación</Text>
              </Link>
              {(ownArtist.role === 'owner' || ownArtist.role === 'admin') && (
                <Link href={`/artist/${ownArtist.id}/edit` as Href}>
                  <Text style={styles.link}>Editar géneros</Text>
                </Link>
              )}
              <Link href={'/events/new' as Href}>
                <Text style={styles.link}>Crear evento</Text>
              </Link>
            </View>
            <SignOutButton />
          </View>
        </ScrollView>
      ) : (
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ScrollView contentContainerStyle={[styles.padded, styles.listenerContent, { paddingBottom: tabBarSpace }]}>
            <ListenerWithData userId={session.user.id} email={email} />
            <SignOutButton />
          </ScrollView>
        </SafeAreaView>
      )}
    </ScreenBackground>
  );
}

function ListenerWithData({ userId, email }: { userId: string; email: string | undefined }) {
  const profile = useMyProfile(userId);
  return <ListenerProfile profile={profile.data} email={email} />;
}

function OwnArtistProfile({ artistId }: { artistId: string }) {
  const { detail, status, retry } = useArtistPage(artistId);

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
  return <ArtistProfileContent artistId={artistId} detail={detail} canDeleteContent />;
}

function SignOutButton() {
  return <CtaButton label="Cerrar sesión" variant="danger" onPress={() => void signOut()} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  padded: { paddingHorizontal: 16 },
  artistContent: { gap: 32 },
  listenerContent: { paddingTop: 64, gap: 40 },
  loader: { marginTop: 120 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  link: { ...typography.bodyMedium, color: colors.accent, textDecorationLine: 'underline' },
});
