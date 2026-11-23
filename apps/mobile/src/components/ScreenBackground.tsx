import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';

// Degradado naranja del diseño («degradados»), exportado desde Figma como imagen:
// el original es un SVG con desenfoque que react-native-svg no reproduce igual.
const gradient = require('../../assets/images/background-gradient.png');

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

// Fondo común de las pantallas: queda fijo aunque el contenido se desplace.
export function ScreenBackground({ children, style }: Props) {
  return (
    <ImageBackground
      source={gradient}
      resizeMode="cover"
      style={[styles.container, style]}
      imageStyle={styles.image}
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.brand01,
    overflow: 'hidden',
  },
  // Sin tamaño explícito, en web la imagen se pinta a su tamaño real y ensancha la página
  image: {
    width: '100%',
    height: '100%',
  },
});
