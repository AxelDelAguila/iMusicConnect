import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, BriefcaseIcon, GearIcon, StarSmallIcon } from '@/components/icons/UiIcons';
import { CtaButton } from '@/components/ui/CtaButton';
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
  // Solo en el perfil propio: engranaje arriba a la derecha que abre «Ajustes»
  onOpenSettings?: () => void;
  // Solo en el perfil propio: «Siguiendo» bajo el nombre, con la valoración a su lado
  followingStat?: ReactNode;
  // Solo en el perfil público ajeno y si acepta contrataciones: botón «Contratar artista»
  showBookButton?: boolean;
  onBook?: () => void;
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
  onOpenSettings,
  followingStat,
  showBookButton = false,
  onBook,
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
          {onOpenSettings ? (
            <GlassIconButton icon={<GearIcon />} onPress={onOpenSettings} accessibilityLabel="Ajustes" />
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{name}</Text>
          {followingStat ? (
            // Perfil propio: «Siguiendo» y «Valoración» lado a lado, con el mismo formato
            <View style={styles.stats}>
              {followingStat}
              <View
                style={styles.stat}
                accessibilityLabel={
                  averageRating === null
                    ? 'Aún sin valoraciones'
                    : `Valoración media ${averageRating.toFixed(1)} de 5`
                }
              >
                <Text style={typography.bodyMedium}>Valoración</Text>
                {/* Sin valoraciones no se muestran 0 estrellas (PA Artista sin valoraciones) */}
                {averageRating === null ? (
                  <Text style={[typography.body, styles.statEmpty]}>Aún ninguna</Text>
                ) : (
                  <View style={styles.rating}>
                    <Text style={typography.heading3}>{averageRating.toFixed(1)}</Text>
                    <StarSmallIcon />
                  </View>
                )}
              </View>
            </View>
          ) : (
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
          )}
          {/* «Seguir» y, si acepta contrataciones, «Contratar» en la misma fila */}
          {onToggleFollow || (showBookButton && onBook) ? (
            <View style={styles.actions}>
              {onToggleFollow ? (
                <PillButton
                  label={isFollowing ? 'Siguiendo' : 'Seguir'}
                  selected={!isFollowing}
                  onPress={onToggleFollow}
                  style={[
                    showBookButton && onBook ? styles.followInRow : null,
                    // Mismo cristal blanco que «Siguiendo» en Home
                    isFollowing && styles.following,
                  ]}
                />
              ) : null}
              {showBookButton && onBook ? (
                <View style={styles.bookInRow}>
                  <CtaButton
                    label="Contratar"
                    onPress={onBook}
                    icon={<BriefcaseIcon color={colors.white} />}
                  />
                </View>
              ) : null}
            </View>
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
  stats: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 24 },
  // Misma caja que «Siguiendo» (FollowingCounter): título y valor centrados
  stat: { alignItems: 'center', gap: 4, paddingHorizontal: 16, paddingVertical: 4 },
  // Mismo alto que la línea del número (heading3) para que ambos bloques queden alineados
  statEmpty: { lineHeight: 21 },
  ratingValue: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 17,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, alignSelf: 'stretch', justifyContent: 'center' },
  followInRow: { flex: 1 },
  following: { backgroundColor: colors.navGlass },
  bookInRow: { flex: 1.4 },
});
