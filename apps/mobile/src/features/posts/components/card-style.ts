import type { ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

// Tarjeta de publicación (feed, perfiles y canciones): blanco sólido con sombra suave anaranjada.
// Sin overflow hidden: en iOS recortaría la sombra (las fotos ya llevan sus esquinas).
export const postCardFrame: ViewStyle = {
  borderRadius: 20,
  backgroundColor: colors.card,
  paddingVertical: 16,
  gap: 12,
  overflow: 'visible',
  shadowColor: '#783C0A',
  shadowOpacity: 0.18,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 4,
};
