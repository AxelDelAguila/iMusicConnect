import {
  RethinkSans_400Regular,
  RethinkSans_500Medium,
  RethinkSans_600SemiBold,
  RethinkSans_700Bold,
} from '@expo-google-fonts/rethink-sans';
import type { TextStyle } from 'react-native';

import { colors } from './colors';

// Fuentes que se cargan al arrancar (app/_layout.tsx)
export const fontAssets = {
  RethinkSans_400Regular,
  RethinkSans_500Medium,
  RethinkSans_600SemiBold,
  RethinkSans_700Bold,
};

export const fonts = {
  regular: 'RethinkSans_400Regular',
  medium: 'RethinkSans_500Medium',
  semiBold: 'RethinkSans_600SemiBold',
  bold: 'RethinkSans_700Bold',
} as const;

// Estilos de texto del diseño: interlineado 1,05 y tracking negativo (−4 % / −5 %)
function textStyle(fontFamily: string, fontSize: number, trackingPercent: number): TextStyle {
  return {
    fontFamily,
    fontSize,
    lineHeight: Math.round(fontSize * 1.05),
    letterSpacing: (fontSize * trackingPercent) / 100,
    color: colors.ink,
  };
}

export const typography = {
  display: textStyle(fonts.semiBold, 36, -4), // Texto principal: ciudad («Valencia»)
  heading1: textStyle(fonts.semiBold, 32, -4), // Cabecera1: título de la ficha de concierto
  heading2: textStyle(fonts.semiBold, 24, -4), // Cabecera2: título de ventanas («Filtros»)
  heading3: textStyle(fonts.semiBold, 20, -3), // Cabecera3: secciones de ventanas («Distancia»)
  bodyLarge: textStyle(fonts.regular, 16, -5), // Texto base: botones, campos y listas
  displaySub: textStyle(fonts.regular, 20, -5), // País junto a la ciudad
  sectionTitle: textStyle(fonts.medium, 20, -5), // «Eventos», «Artistas»
  sectionTitleLarge: textStyle(fonts.medium, 24, -5), // «Artistas» de la página de evento
  bodyMedium: textStyle(fonts.medium, 16, -5), // Títulos de tarjeta y nombres
  body: textStyle(fonts.regular, 14, -5), // Fechas, géneros, textos secundarios
};
