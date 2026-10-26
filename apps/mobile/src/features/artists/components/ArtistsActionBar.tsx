import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

interface ArtistsActionBarProps {
  artistName: string;
  onHire?: () => void;
}

// Barra fija en la parte inferior del perfil con el botón de contratar
export function ArtistsActionBar({ artistName, onHire }: ArtistsActionBarProps) {
  return (
    <View style={styles.bar}>
      <Pressable style={styles.hireButton} onPress={onHire}>
        <Text style={styles.hireButtonText}>Contratar a {artistName}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28, // Espacio para la barra de inicio del iPhone
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  hireButton: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  hireButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
});