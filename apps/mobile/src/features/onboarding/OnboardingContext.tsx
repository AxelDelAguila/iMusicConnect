import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Place } from '@/hooks/usePlaceSearch';

export type UserType = 'listener' | 'artist';

export interface OnboardingPreferences {
  city: Place | null;
  genres: string[];
  userType: UserType;
}

// Fase del flujo de entrada:
// - idle: sin flujo en curso (según haya sesión o no se ve la app o la bienvenida)
// - signingUp: se está creando la cuenta; se mantiene la pantalla de registro hasta saber el resultado
//   (si no, al iniciarse la sesión la app saltaría un momento a las pestañas)
// - onboarding: la cuenta ya está creada y se muestra el onboarding. SOLO tras crear cuenta, nunca al iniciar sesión.
// - verifying: tras el onboarding, si hace falta confirmar el correo, se pide el código que llega por email.
type Phase = 'idle' | 'signingUp' | 'onboarding' | 'verifying';

interface OnboardingContextValue {
  phase: Phase;
  /** Correo con el que se acaba de registrar el usuario (para avisos al terminar). */
  signUpEmail: string | null;
  preferences: OnboardingPreferences | null;
  beginSignUp: () => void;
  cancelSignUp: () => void;
  startOnboarding: (email: string) => void;
  /** requiresVerification: aún no hay sesión porque falta confirmar el correo con el código. */
  finishOnboarding: (preferences: OnboardingPreferences, requiresVerification: boolean) => void;
  finishVerification: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [signUpEmail, setSignUpEmail] = useState<string | null>(null);
  // Lo elegido en el onboarding. En la cuenta lo guarda la pantalla de onboarding
  // (features/onboarding/api/save-onboarding.ts); aquí solo queda una copia en memoria.
  const [preferences, setPreferences] = useState<OnboardingPreferences | null>(null);

  const beginSignUp = useCallback(() => setPhase('signingUp'), []);
  const cancelSignUp = useCallback(() => setPhase('idle'), []);
  const startOnboarding = useCallback((email: string) => {
    setSignUpEmail(email);
    setPhase('onboarding');
  }, []);
  const finishOnboarding = useCallback((next: OnboardingPreferences, requiresVerification: boolean) => {
    setPreferences(next);
    setPhase(requiresVerification ? 'verifying' : 'idle');
  }, []);
  const finishVerification = useCallback(() => setPhase('idle'), []);

  const value = useMemo(
    () => ({ phase, signUpEmail, preferences, beginSignUp, cancelSignUp, startOnboarding, finishOnboarding, finishVerification }),
    [phase, signUpEmail, preferences, beginSignUp, cancelSignUp, startOnboarding, finishOnboarding, finishVerification],
  );
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding debe usarse dentro de <OnboardingProvider>');
  }
  return context;
}
