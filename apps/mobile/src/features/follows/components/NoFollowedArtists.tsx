import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

interface NoFollowedArtistsProps {
  onExplore: () => void;
  onNearby: () => void;
}

// Estado vacío de la lista "Siguiendo" (PA Sin artistas seguidas)
export function NoFollowedArtists({ onExplore, onNearby }: NoFollowedArtistsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>♡</Text>
      </View>
      <Text style={styles.title}>Aún no sigues a ninguna artista</Text>
      <Text style={styles.text}>
        Sigue a tus artistas favoritas para enterarte de sus próximos conciertos.
      </Text>

      <Pressable style={styles.primaryButton} onPress={onExplore}>
        <Text style={styles.primaryButtonText}>Explorar artistas</Text>
      </Pressable>
      <Pressable style={styles.secondaryButton} onPress={onNearby}>
        <Text style={styles.secondaryButtonText}>Ver "Cerca de mí"</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  icon: {
    fontSize: 26,
    color: colors.accent,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  text: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 8,
  },
  primaryButton: {
    alignSelf: 'stretch',
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  secondaryButton: {
    alignSelf: 'stretch',
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
});