import { Image, StyleSheet, Text, View } from 'react-native';

import { GearIcon } from '@/components/icons/UiIcons';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { FollowingCounter } from '@/features/follows/components/FollowingCounter';
import { useLocation } from '@/hooks/useLocation';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

import type { MyProfile } from '../api/use-my-profile';
import { ProfileField } from './ProfileField';

interface Props {
  profile: MyProfile | undefined;
  // Engranaje arriba a la derecha: abre «Ajustes» (correo, editar perfil y cerrar sesión)
  onOpenSettings?: () => void;
}

const AVATAR_SIZE = 140;

// «PERFIL USUARIO OYENTE» del diseño: foto, nombre con «Siguiendo» debajo y ubicación.
// El correo está en «Ajustes».
// Sin «Gustos musicales» (aún no se guardan).
export function ListenerProfile({ profile, onOpenSettings }: Props) {
  const { city } = useLocation();
  const name = profile?.display_name || profile?.username || 'Tu perfil';

  return (
    <View style={styles.container}>
      {onOpenSettings ? (
        <View style={styles.edit}>
          <GlassIconButton icon={<GearIcon />} onPress={onOpenSettings} accessibilityLabel="Ajustes" />
        </View>
      ) : null}
      <View style={styles.identity}>
        {profile?.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.initials}>{getInitials(name)}</Text>
          </View>
        )}
        <Text style={[typography.display, styles.center]}>{name}</Text>
        <FollowingCounter />
      </View>

      {/* Ciudad actual del móvil, como en «Cerca de mí» */}
      <ProfileField label="Ubicación" value={city ?? 'Sin ubicación'} />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 32 },
  edit: { position: 'absolute', top: 0, right: 0, zIndex: 1 },
  identity: { alignItems: 'center', gap: 8 },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatarPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.semiBold, fontSize: 48, color: colors.white },
  center: { textAlign: 'center' },
});
