import { StyleSheet, Text, View } from 'react-native';

import { CloseIcon } from '@/components/icons/UiIcons';
import { typography } from '@/theme/typography';

import { GlassIconButton } from './GlassIconButton';

interface Props {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
}

// Cabecera de las pantallas de crear («botones» del diseño): título grande y X translúcida.
export function ModalHeader({
  title,
  onClose,
  closeDisabled = false,
}: Props) {
  return (
    <View style={styles.row}>
      <Text style={[typography.display, styles.title]}>{title}</Text>
      <GlassIconButton
        icon={<CloseIcon size={20} />}
        onPress={onClose}
        accessibilityLabel="Cerrar"
        disabled={closeDisabled}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  title: { flex: 1 },
});