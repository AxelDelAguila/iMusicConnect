import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, PencilIcon, StarSmallIcon } from '@/components/icons/UiIcons';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { PillButton } from '@/components/ui/PillButton';
import { genreLabel, normalizeGenres } from '@/constants/music-genres';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

export interface ArtistProfileHeaderProps {
  name: string;
  avatarUrl: string | null;
  bio: string | null;
  // Géneros del artista: etiquetas de solo lectura bajo la bio (sin géneros no se pinta nada)
  genres?: string[];
  averageRating: number | null; // null = aún sin valoraciones
  // Sin estas props (perfil propio) no se pintan «Seguir» ni «Volver»
  isFollowing?: boolean;
  onToggleFollow?: () => void;
  onBack?: () => void;
  // Solo en el perfil propio si puede editarlo: lápiz arriba a la derecha
  onEdit?: () => void;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

// «header artista» del diseño: foto a todo el ancho con el botón de volver, nombre centrado,
// nota media y biografía. El botón Seguir no está en el diseño (se mantiene a petición).
export function ArtistProfileHeader({
  name,
  avatarUrl,
  bio,
  genres = [],
  averageRating,
  isFollowing = false,
  onToggleFollow,
  onBack,
  onEdit,
}: ArtistProfileHeaderProps) {
  const insets = useSafeAreaInsets();
  const genreValues = normalizeGenres(genres);

  return (
    <View style={styles.container}>
      <View style={[styles.cover, { paddingTop: insets.top + 8 }]}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.coverPlaceholder]}>
            <Text style={styles.coverInitials}>{getInitials(name)}</Text>
          </View>
        )}
        <View style={styles.coverActions}>
          {onBack ? <GlassIconButton icon={<BackIcon />} onPress={onBack} accessibilityLabel="Volver" /> : <View />}
          {onEdit ? (
            <GlassIconButton icon={<PencilIcon />} onPress={onEdit} accessibilityLabel="Editar perfil" />
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.data}>
            {/* Sin valoraciones no se muestran 0 estrellas (PA Artista sin valoraciones) */}
            {averageRating === null ? (
              <Text style={typography.bodyLarge}>Aún sin valoraciones</Text>
            ) : (
              <View style={styles.rating} accessibilityLabel={`Valoración media ${averageRating.toFixed(1)} de 5`}>
                <Text style={styles.ratingValue}>{averageRating.toFixed(1)}</Text>
                <StarSmallIcon />
              </View>
            )}
          </View>
          {onToggleFollow ? (
            <PillButton
              label={isFollowing ? 'Siguiendo' : 'Seguir'}
              selected={!isFollowing}
              onPress={onToggleFollow}
              style={styles.follow}
            />
          ) : null}
        </View>
        {bio ? <Text style={typography.body}>{bio}</Text> : null}
        {genreValues.length > 0 ? (
          <View style={styles.genres} accessibilityLabel={`Géneros: ${genreValues.map(genreLabel).join(', ')}`}>
            {genreValues.map((genre) => (
              <View key={genre} style={styles.genre}>
                <Text style={typography.body}>{genreLabel(genre)}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  cover: {
    height: 216,
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Etiqueta de solo lectura: pastilla con borde, más baja que «botón pastilla»
  genre: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverActions: { flexDirection: 'row', justifyContent: 'space-between' },
  coverPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitials: {
    fontFamily: fonts.semiBold,
    fontSize: 64,
    color: colors.white,
  },
  body: { paddingHorizontal: 16, gap: 16 },
  titleBlock: { gap: 8, alignItems: 'center' },
  // 36 Medium, tracking −5 %
  name: {
    fontFamily: fonts.medium,
    fontSize: 36,
    lineHeight: 38,
    letterSpacing: -1.8,
    color: colors.ink,
    textAlign: 'center',
  },
  data: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 17,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  follow: { marginTop: 4 },
});
