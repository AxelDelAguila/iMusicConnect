import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

// Contenido de un mensaje, para guardarlo en el estado de una pantalla
export interface ToastMessage {
  message: string;
  actionLabel: string;
  onAction: () => void;
  variant: 'info' | 'error';
}

interface ToastProps {
  visible: boolean;
  message: string;
  actionLabel?: string; // p. ej. "Deshacer" o "Reintentar"
  onAction?: () => void;
  onHide: () => void;
  durationMs?: number;
  variant?: 'info' | 'error';
}

// Mensaje breve que aparece abajo y se oculta solo tras unos segundos
export function Toast({
  visible,
  message,
  actionLabel,
  onAction,
  onHide,
  durationMs = 4000,
  variant = 'info',
}: ToastProps) {
  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = setTimeout(onHide, durationMs);
    // Si el mensaje se oculta antes (p. ej. al pulsar Deshacer), se cancela el temporizador
    return () => clearTimeout(timer);
  }, [visible, onHide, durationMs]);

  if (!visible) {
    return null;
  }

  return (
    <View style={[styles.toast, variant === 'error' && styles.toastError]}>
      <Text style={styles.message}>{message}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.toast,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toastError: {
    backgroundColor: colors.error,
  },
  message: {
    flex: 1,
    fontSize: 13,
    color: colors.white,
  },
  action: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
    textDecorationLine: 'underline',
  },
});