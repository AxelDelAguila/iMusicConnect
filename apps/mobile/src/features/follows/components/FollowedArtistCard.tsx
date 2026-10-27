import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { getInitials } from '../../artists/components/ArtistProfileHeader';
import type { MockArtist } from '../../artists/mocks/mockArtists';
import { formatShortDate, getNextEvent } from '../../artists/utils/events';

interface FollowedArtistCardProps {
  artist: MockArtist;
  onPress: () => void;
}

// Tarjeta de la lista "Siguiendo": nombre, géneros y próximo evento (PA Ver las artistas seguidas)
export function FollowedArtistCard({ artist, onPress }: FollowedArtistCardProps) {
  const nextEvent = getNextEvent(artist.events);

  // Perfil desactivado: se muestra marcado y no se puede abrir (PA Artista seguida que deja de estar disponible)
  if (!artist.isAvailable) {
    return (
      <View style={[styles.card, styles.cardUnavailable]}>
        <View style={[styles.avatar, styles.avatarUnavailable]}>
          <Text style={styles.avatarText}>{getInitials(artist.name)}</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.name}>{artist.name}</Text>
          <Text style={styles.genres}>Perfil no disponible</Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{getInitials(artist.name)}</Text>
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{artist.name}</Text>
        <Text style={styles.genres}>{artist.genres.join(' · ')}</Text>
        {nextEvent ? (
          <Text style={styles.nextEvent}>
            Próximo: {formatShortDate(nextEvent.startsAt)} · {nextEvent.title}
          </Text>
        ) : (
          <Text style={styles.genres}>Sin eventos próximos</Text>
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
  cardUnavailable: {
    opacity: 0.5,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarUnavailable: {
    backgroundColor: colors.textMuted,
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
  genres: {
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