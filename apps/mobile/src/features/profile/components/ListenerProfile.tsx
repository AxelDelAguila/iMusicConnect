import { router } from 'expo-router';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

import { PillButton } from '@/components/ui/PillButton';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { useFollowedArtists } from '@/features/follows/api/get-followed-artists';
import { useFollows } from '@/features/follows/FollowsContext';
import { useLocation } from '@/hooks/useLocation';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

import type { MyProfile } from '../api/use-my-profile';
import { ProfileField } from './ProfileField';

interface Props {
  profile: MyProfile | undefined;
  email: string | undefined;
}

const AVATAR_SIZE = 140;

// «PERFIL USUARIO OYENTE» del diseño: foto, nombre, correo, ubicación y artistas que sigues.
// Sin «Gustos musicales» (aún no se guardan) ni el lápiz de editar (pantalla fuera de alcance).
export function ListenerProfile({ profile, email }: Props) {
  const { city } = useLocation();
  const { followedIds, isLoading: followsLoading } = useFollows();
  const followed = useFollowedArtists(followedIds);
  const name = profile?.display_name || profile?.username || 'Tu perfil';

  return (
    <View style={styles.container}>
      <View style={styles.identity}>
        {profile?.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.initials}>{getInitials(name)}</Text>
          </View>
        )}
        <Text style={[typography.display, styles.center]}>{name}</Text>
      </View>

      {email ? <ProfileField label="Correo" value={email} muted /> : null}
      {/* Ciudad actual del móvil, como en «Cerca de mí» */}
      <ProfileField label="Ubicación" value={city ?? 'Sin ubicación'} />

      <ProfileField label="Artistas que sigues">
        {followsLoading || (followed.isLoading && followedIds.length > 0) ? (
          <ActivityIndicator color={colors.ink} style={styles.loader} />
        ) : followed.data?.length ? (
          <View style={styles.chips}>
            {followed.data.map((artist) => (
              <PillButton
                key={artist.id}
                label={artist.name}
                outlined
                onPress={() => router.push({ pathname: '/artists/[id]', params: { id: artist.id } })}
              />
            ))}
          </View>
        ) : (
          <Text style={typography.body}>Aún no sigues a ningún artista.</Text>
        )}
      </ProfileField>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 32 },
  identity: { alignItems: 'center', gap: 8 },
  avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 },
  avatarPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.semiBold, fontSize: 48, color: colors.white },
  center: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  loader: { alignSelf: 'flex-start' },
});
