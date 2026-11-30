import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { flushPendingOnboarding, invalidateAfterOnboarding } from '../api/save-onboarding';

// En cuanto hay sesión, envía las preferencias del onboarding que quedaron pendientes en el
// dispositivo: tras verificar el correo con el código, o al volver a abrir la app si el
// guardado falló antes. Si vuelve a fallar se queda pendiente para el siguiente intento.
export function useFlushPendingOnboarding(email: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!email) return;
    let cancelled = false;
    flushPendingOnboarding(email)
      .then((saved) => {
        if (saved && !cancelled) return invalidateAfterOnboarding(queryClient);
      })
      .catch((e) => console.warn('No se pudieron guardar las preferencias del onboarding', e));
    return () => {
      cancelled = true;
    };
  }, [email, queryClient]);
}
