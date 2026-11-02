import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { getInitials } from '../../artists/components/ArtistProfileHeader';
import { FollowButton } from './FollowButton';

interface ArtistFollowCardProps {
  name: string;
  info: string; // p. ej. "Solista · Valencia · a unos 3 km"
  isFollowing: boolean;
  onToggleFollow: () => void;
  onPress: () => void;
}

// Tarjeta de artista con botón de seguir, para "Cerca de mí", búsqueda o eventos
// (PA Seguir a una artista desde resultados o un evento)
export function ArtistFollowCard({ name, info, isFollowing, onToggleFollow, onPress }: ArtistFollowCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(name)}</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.info}>{info}</Text>
      </View>
      <FollowButton isFollowing={isFollowing} onPress={onToggleFollow} size="small" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  details: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  info: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
