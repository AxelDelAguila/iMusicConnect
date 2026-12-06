import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { useSession } from '@/features/auth/api/use-session';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { useEditableProfile } from '@/features/profile/api/get-editable-profile';
import { EditProfileForm } from '@/features/profile/components/EditProfileForm';
import type { ProfileKind } from '@/features/profile/schemas/edit-profile';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// /profile/edit?type=user|artist&id=…
// Usuario: solo el propio. Artista: si es owner/admin. Es solo UX: quien decide es el RLS.
export default function EditProfileScreen() {
  const params = useLocalSearchParams<{ type?: string; id?: string }>();
  const kind: ProfileKind | undefined =
    params.type === 'user' || params.type === 'artist' ? params.type : undefined;
  const { session } = useSession();
  const access = useUserRole();
  const profile = useEditableProfile(kind, params.id);

  if (!session) return null; // el guard de _layout ya redirige a la bienvenida

  const allowed =
    kind === 'user'
      ? params.id === session.user.id
      : kind === 'artist'
        ? access.artists.some((a) => a.id === params.id && (a.role === 'owner' || a.role === 'admin'))
        : false;

  let body: React.ReactNode;
  if (access.isLoading || (allowed && profile.isLoading)) {
    body = <ActivityIndicator color={colors.ink} style={styles.loader} />;
  } else if (!allowed) {
    body = <Message text="No tienes permiso para editar este perfil." />;
  } else if (!profile.data) {
    body = (
      <Pressable onPress={() => void profile.refetch()} accessibilityRole="button">
        <Message text="No se ha podido cargar el perfil. Toca para reintentar." />
      </Pressable>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        {body === undefined && profile.data ? (
          <EditProfileForm
            profile={profile.data}
            email={kind === 'user' ? session.user.email : undefined}
          />
        ) : (
          <View style={styles.inner}>
            <ModalHeader title="Editar perfil" onClose={() => router.back()} />
            {body}
          </View>
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function Message({ text }: { text: string }) {
  return <Text style={[typography.bodyLarge, styles.message]}>{text}</Text>;
}

const styles = StyleSheet.create({
  // 16 arriba, como «Nuevo evento»
  flex: { flex: 1, paddingTop: 16, gap: 24 },
  inner: { flex: 1, gap: 24 },
  loader: { marginTop: 32 },
  message: { paddingHorizontal: 16 },
});
