import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

interface ProfileStatusMessageProps {
  icon: string;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  onBack?: () => void;
}

// Pantalla completa para cuando el perfil no se puede mostrar:
// - PA Perfil de artista no disponible: "Este perfil no está disponible" + "Volver a la búsqueda"
// - PA Error de carga del perfil: "No se ha podido cargar el perfil" + "Reintentar"
export function ProfileStatusMessage({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  onBack,
}: ProfileStatusMessageProps) {
  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable style={styles.backButton} onPress={onBack} accessibilityLabel="Volver">
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
      ) : null}

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        <Pressable style={styles.actionButton} onPress={onAction}>
          <Text style={styles.actionButtonText}>{actionLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Textos de los dos casos del PDF, para usarlos igual en todas las pantallas
export const profileUnavailableTexts = {
  icon: '⊘',
  title: 'Este perfil no está disponible',
  message: 'Puede que el artista haya desactivado su perfil o que el enlace ya no sea válido.',
  actionLabel: 'Volver a la búsqueda',
};

export const profileLoadErrorTexts = {
  icon: '⚠',
  title: 'No se ha podido cargar el perfil',
  message: 'Revisa tu conexión e inténtalo de nuevo.',
  actionLabel: 'Reintentar',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  backButtonText: {
    fontSize: 18,
    color: colors.text,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 32,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  icon: {
    fontSize: 24,
    color: colors.accent,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  message: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 8,
  },
  actionButton: {
    alignSelf: 'stretch',
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
});
