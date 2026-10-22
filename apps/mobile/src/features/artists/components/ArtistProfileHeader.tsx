import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { RatingStars } from './RatingStars';

export interface ArtistProfileHeaderProps {
  name: string;
  avatarUrl: string | null;
  genres: string[];
  locationLabel: string; // Ciudad o zona aproximada, nunca la dirección exacta (PA Privacidad)
  averageRating: number | null; // null = aún sin valoraciones
  totalReviews: number;
  followersCount?: number; // Solo el número, nunca quién sigue (PA Privacidad de los seguidores)
  isFollowing?: boolean;
  onToggleFollow?: () => void;
  isFavorite?: boolean;
  onBack?: () => void;
  onToggleFavorite?: () => void;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function ArtistProfileHeader({
  name,
  avatarUrl,
  genres,
  locationLabel,
  averageRating,
  totalReviews,
  followersCount,
  isFollowing = false,
  onToggleFollow,
  isFavorite = false,
  onBack,
  onToggleFavorite,
}: ArtistProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.cover}>
        <Pressable style={styles.roundButton} onPress={onBack} accessibilityLabel="Volver">
          <Text style={styles.roundButtonText}>‹</Text>
        </Pressable>
        <Pressable
          style={styles.roundButton}
          onPress={onToggleFavorite}
          accessibilityLabel={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        >
          <Text style={styles.roundButtonText}>{isFavorite ? '♥' : '♡'}</Text>
        </Pressable>
      </View>

      {avatarUrl ? (
        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarInitials}>{getInitials(name)}</Text>
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{name}</Text>
          <Pressable
            style={[styles.followButton, isFollowing && styles.followButtonActive]}
            onPress={onToggleFollow}
          >
            <Text style={[styles.followButtonText, isFollowing && styles.followButtonTextActive]}>
              {isFollowing ? '✓ Siguiendo' : '+ Seguir'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.genres}>
          {genres.map((genre) => (
            <View key={genre} style={styles.chip}>
              <Text style={styles.chipText}>{genre}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.location}>⌖ {locationLabel}</Text>

        <View style={styles.rating}>
          {/* Sin valoraciones no se muestran 0 estrellas (PA Artista sin valoraciones) */}
          {averageRating === null ? (
            <View style={styles.chip}>
              <Text style={styles.chipText}>Aún sin valoraciones</Text>
            </View>
          ) : (
            <>
              <RatingStars rating={averageRating} />
              <Text style={styles.ratingCount}>({totalReviews} valoraciones)</Text>
            </>
          )}
          {followersCount !== undefined ? (
            <Text style={styles.ratingCount}>
              · {followersCount} {followersCount === 1 ? 'seguidor' : 'seguidores'}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const AVATAR_SIZE = 72;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  cover: {
    height: 140,
    backgroundColor: colors.cover,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  roundButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundButtonText: {
    fontSize: 18,
    color: colors.text,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: 14,
    marginTop: -AVATAR_SIZE / 2,
    marginLeft: 20,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: colors.white,
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  info: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    flexShrink: 1,
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  genres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: colors.chip,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  chipText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  followButton: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: colors.accent,
  },
  followButtonActive: {
    backgroundColor: colors.successBackground,
  },
  followButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  followButtonTextActive: {
    color: colors.success,
  },
  location: {
    fontSize: 13,
    color: colors.textMuted,
  },
  rating: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  ratingCount: {
    fontSize: 13,
    color: colors.textMuted,
  },
});