import { StyleSheet, Text, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { typography } from '@/theme/typography';

interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Ventana emergente inferior para confirmar una acción, con el mismo estilo que el resto
// de ventanas del diseño (degradado, título de ventana y «boton cta»):
// la acción en pastilla negra y la salida en pastilla blanca. Cerrar o tocar fuera = cancelar.
export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  return (
    <GradientSheet
      visible={visible}
      title={title}
      onClose={onCancel}
      footer={
        <View style={styles.actions}>
          <CtaButton label={confirmLabel} onPress={onConfirm} />
          <CtaButton label={cancelLabel} variant="light" onPress={onCancel} />
        </View>
      }
    >
      <Text style={typography.bodyLarge}>{message}</Text>
    </GradientSheet>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 8 },
});
