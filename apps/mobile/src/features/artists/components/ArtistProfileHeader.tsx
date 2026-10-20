import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export interface ArtistProfileHeaderProps {
  name: string;
  avatarUrl: string | null;
  genres: string[];
  locationLabel: string; // Ciudad o zona aproximada, nunca la dirección exacta (PA Privacidad)
  averageRating: number | null; // null = aún sin valoraciones
  totalReviews: number;
  isFavorite?: boolean;
  onBack?: () => void;
  onToggleFavorite?: () => void;
}

const colors = {
  cover: '#DDA86E',
  background: '#FAF1E4',
  accent: '#B85C38',
  text: '#2B1E16',
  textMuted: '#7A6A5C',
  chip: '#EFE3D0',
  star: '#E0A030',
  starEmpty: '#E3D6C4',
  white: '#FFFFFF',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function formatRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',');
}

export function ArtistProfileHeader({
  name,
  avatarUrl,
  genres,
  locationLabel,
  averageRating,
  totalReviews,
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
        <Text style={styles.name}>{name}</Text>

        <View style={styles.genres}>
          {genres.map((genre) => (
            <View key={genre} style={styles.chip}>
              <Text style={styles.chipText}>{genre}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.location}>⌖ {locationLabel}</Text>

        {/* Sin valoraciones no se muestran 0 estrellas (PA Artista sin valoraciones) */}
        {averageRating === null ? (
          <View style={[styles.chip, styles.noRatingChip]}>
            <Text style={styles.chipText}>Aún sin valoraciones</Text>
          </View>
        ) : (
          <View style={styles.rating}>
            <Text style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Text
                  key={n}
                  style={{ color: n <= Math.round(averageRating) ? colors.star : colors.starEmpty }}
                >
                  ★
                </Text>
              ))}
            </Text>
            <Text style={styles.ratingValue}>{formatRating(averageRating)}</Text>
            <Text style={styles.ratingCount}>({totalReviews} valoraciones)</Text>
          </View>
        )}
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
  name: {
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
  noRatingChip: {
    alignSelf: 'flex-start',
  },
  location: {
    fontSize: 13,
    color: colors.textMuted,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stars: {
    fontSize: 14,
    letterSpacing: 1,
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  ratingCount: {
    fontSize: 13,
    color: colors.textMuted,
  },
});