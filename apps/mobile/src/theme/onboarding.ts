import { Platform, type TextStyle } from 'react-native';

// Valores sacados del diseño de Figma (⭐ ONBOARDING).
export const onboardingColors = {
  orange01: '#F2BD5A', // naranjas2/naranja 01 (fondo base)
  orange02: '#E18F42', // naranjas2/naranja 02
  red: '#DA3D34',
  text: '#0C0C0D',
  white: '#FFFFFF',
  // Rojo oscuro para errores: el rojo normal se pierde sobre el fondo naranja
  error: '#8A1C14',
};

// Rethink Sans. Los nombres son los que debe registrar useFonts (ver fonts en el _layout).
// En web se añade una fuente de respaldo para que, mientras no cargue, no salga una serif.
function family(name: string): string {
  return Platform.OS === 'web' ? `${name}, system-ui, sans-serif` : name;
}

export const onboardingFonts = {
  regular: family('RethinkSans-Regular'),
  medium: family('RethinkSans-Medium'),
  semibold: family('RethinkSans-SemiBold'),
};

export const onboardingText = {
  // "Bienvenido a iMusicConnect", "Crea tu cuenta": 48px, 600, interlineado 105%, tracking -0.04em
  title: {
    fontFamily: onboardingFonts.semibold,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -1.92,
    textAlign: 'center',
    color: onboardingColors.text,
  },
  // Texto de campos, chips y botones: 16px, 400, tracking -0.05em
  body: {
    fontFamily: onboardingFonts.regular,
    fontSize: 16,
    lineHeight: 17,
    letterSpacing: -0.8,
    color: onboardingColors.text,
  },
} satisfies Record<string, TextStyle>;
