import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { OnboardingPreferences } from '../OnboardingContext';

// Guarda en la cuenta lo elegido en el onboarding (RPC complete_onboarding, migración
// 20261130120000_onboarding_profiles.sql). Si es "Artista", la base de datos le crea un perfil
// de artista del que queda como owner. Requiere sesión iniciada.
// Devuelve el id del perfil de artista (null para oyentes).
export async function saveOnboarding({ city, genres, userType }: OnboardingPreferences): Promise<string | null> {
  const { data, error } = await supabase.rpc('complete_onboarding', {
    p_user_type: userType,
    p_genres: genres,
    p_city: city?.label ?? null,
    p_lat: city?.coords.latitude ?? null,
    p_lng: city?.coords.longitude ?? null,
  });
  if (error) throw error;
  return (data as string | null) ?? null;
}

// Tras guardar cambian el perfil, los artistas del usuario y, con ellos, su rol y permisos
export function invalidateAfterOnboarding(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['users'] }),
    queryClient.invalidateQueries({ queryKey: ['artists'] }),
    queryClient.invalidateQueries({ queryKey: ['events', 'organizers'] }),
  ]);
}

// Con "Confirm email" no hay sesión durante el onboarding: las preferencias se guardan en el
// dispositivo (por correo) y se envían en cuanto se verifica la cuenta, aunque se cierre la app
// entre medias o se verifique más tarde desde el login.
const pendingKey = (email: string) => `onboarding:pending:${email.trim().toLowerCase()}`;

export async function storePendingOnboarding(email: string, preferences: OnboardingPreferences): Promise<void> {
  await AsyncStorage.setItem(pendingKey(email), JSON.stringify(preferences));
}

export async function takePendingOnboarding(email: string): Promise<OnboardingPreferences | null> {
  const raw = await AsyncStorage.getItem(pendingKey(email));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OnboardingPreferences;
  } catch {
    await AsyncStorage.removeItem(pendingKey(email));
    return null;
  }
}

export async function clearPendingOnboarding(email: string): Promise<void> {
  await AsyncStorage.removeItem(pendingKey(email));
}

// Se llama justo después de verificar el correo: si hay preferencias pendientes, se guardan.
// Si falla, se conservan para reintentar en la próxima verificación y se relanza el error.
export async function flushPendingOnboarding(email: string): Promise<boolean> {
  const pending = await takePendingOnboarding(email);
  if (!pending) return false;
  await saveOnboarding(pending);
  await clearPendingOnboarding(email);
  return true;
}
