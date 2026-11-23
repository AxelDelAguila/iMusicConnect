import { router } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ScreenBackground } from '@/components/ScreenBackground';

import { useToast } from '@/components/ToastProvider';
import { colors } from '@/theme/colors';

import { useUserRole, type UserAccess } from '../hooks/use-user-role';

interface Props {
  // Decide si el usuario puede ver la pantalla (p. ej. a => a.canCreateEvent)
  allow: (access: UserAccess) => boolean;
  children: ReactNode;
}

// Protege una pantalla por rol: si no tiene permiso, vuelve atrás con un aviso.
// Es solo UX: quien de verdad impide crear contenido es el RLS de Supabase.
export function RequireAccess({ allow, children }: Props) {
  const access = useUserRole();
  const { showToast } = useToast();
  const allowed = !access.isLoading && allow(access);
  const denied = !access.isLoading && !allowed;

  useEffect(() => {
    if (!denied) return;
    showToast('No tienes permiso para crear este contenido.');
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [denied, showToast]);

  if (!allowed) {
    return (
      <ScreenBackground style={styles.center}>
        <ActivityIndicator color={colors.ink} />
      </ScreenBackground>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
