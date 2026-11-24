import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CloseIcon } from '@/components/icons/UiIcons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface Props {
  visible: boolean;
  title: string;
  onClose: () => void;
  // Título grande (ficha de concierto) o de ventana (filtros)
  titleSize?: 'large' | 'normal';
  // Pie fijo (botón principal), siempre visible
  footer?: ReactNode;
  children: ReactNode;
}

// «degradado simple» del diseño: naranja 02 arriba y rojo abajo. El rojo puro queda por
// debajo del borde (124,78 %), así que el final visible es el color al 80 % del recorrido.
const GRADIENT = [colors.brand02, '#DB4D37'] as const;

// Ventana emergente inferior del diseño («pop-up filtros», «pop-up concierto»): sube desde abajo,
// tapa la barra de navegación y se cierra con la X o tocando fuera.
export function GradientSheet({ visible, title, onClose, titleSize = 'normal', footer, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar" />
      <LinearGradient colors={GRADIENT} style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.titleRow}>
          <Text style={[titleSize === 'large' ? typography.heading1 : typography.heading2, styles.title]}>
            {title}
          </Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar" hitSlop={12}>
            <CloseIcon />
          </Pressable>
        </View>
        {children}
        {footer}
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  sheet: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 32,
    gap: 32,
    maxHeight: '85%',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  title: {
    flex: 1,
  },
});
