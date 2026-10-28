import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { getInitials } from '../../artists/components/ArtistProfileHeader';

interface FollowedArtistCardProps {
  name: string;
  subtitle: string; // p. ej. "Solista · Valencia"
  nextEventLabel: string | null; // p. ej. "Próximo: 02 nov · Tablao — La Parra"
  onPress: () => void;
}

// Tarjeta de la lista "Siguiendo": nombre, tipo, ciudad y próximo evento (PA Ver las artistas seguidas)
export function FollowedArtistCard({ name, subtitle, nextEventLabel, onPress }: FollowedArtistCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(name)}</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {nextEventLabel ? (
          <Text style={styles.nextEvent}>{nextEventLabel}</Text>
        ) : (
          <Text style={styles.subtitle}>Sin eventos próximos</Text>
        )}
      </View>
      <Text style={styles.chevron}>›</Text>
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
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  nextEvent: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
});
