import { zodResolver } from '@hookform/resolvers/zod';
import { router, usePreventRemove } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { PillButton } from '@/components/ui/PillButton';
import { MAX_GENRES, MUSIC_GENRES, normalizeGenres } from '@/constants/music-genres';
import { PillInput } from '@/features/auth/components/PillInput';
import { toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import type { EditableProfile } from '../api/get-editable-profile';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import {
  BIO_MAX,
  CITY_MAX,
  editProfileSchema,
  NAME_MAX,
  type AvatarAsset,
  type EditProfileValues,
} from '../schemas/edit-profile';
import { AvatarPicker } from './AvatarPicker';
import { ProfileField } from './ProfileField';

interface Props {
  profile: EditableProfile;
  // Solo usuario: correo de la sesión (no se puede cambiar aquí)
  email?: string;
}

// «Editar perfil»: foto y nombre (usuario) o foto, nombre, ciudad y bio (artista).
// El username y el correo se ven pero no se editan. Al salir con cambios se pide confirmación.
export function EditProfileForm({ profile, email }: Props) {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const update = useUpdateProfile(profile.kind, profile.id);
  const isArtist = profile.kind === 'artist';

  const [newAvatar, setNewAvatar] = useState<AvatarAsset | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  // Salida bloqueada a la espera de confirmar: `repeat` la reanuda
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: { name: profile.name, city: profile.city, bio: profile.bio, genres: profile.genres },
  });

  const hasChanges = isDirty || newAvatar !== null;
  const busy = update.isPending;

  // Salir con cambios sin guardar (X, gesto o botón atrás) → «¿Descartar cambios?»
  const disablePrevention = usePreventRemove(hasChanges && !saved, ({ repeat }) => {
    if (!busy) setPendingLeave(() => repeat);
  });

  const onSubmit = handleSubmit((values) => {
    update.mutate(
      { values, newAvatar, previousAvatarUrl: profile.avatarUrl },
      {
        onSuccess: () => {
          setSaved(true);
          disablePrevention();
          showToast('Perfil actualizado');
          router.back();
        },
      },
    );
  });

  const discard = () => {
    const repeat = pendingLeave;
    setPendingLeave(null);
    disablePrevention();
    repeat?.();
  };

  return (
    <View style={styles.flex}>
      <ModalHeader title="Editar perfil" onClose={() => router.back()} closeDisabled={busy} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <AvatarPicker
              uri={newAvatar?.uri ?? profile.avatarUrl}
              name={field.value}
              disabled={busy}
              onPick={(asset) => {
                setAvatarError(null);
                setNewAvatar(asset);
              }}
              onInvalid={setAvatarError}
            />
          )}
        />
        {avatarError ? <Text style={[typography.body, styles.error, styles.center]}>{avatarError}</Text> : null}

        <Field label="Nombre" error={errors.name?.message}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <PillInput
                placeholder="Nombre"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                editable={!busy}
                maxLength={NAME_MAX + 10}
                autoCapitalize="words"
              />
            )}
          />
        </Field>

        {isArtist ? (
          <>
            <Field label="Ciudad" error={errors.city?.message}>
              <Controller
                control={control}
                name="city"
                render={({ field }) => (
                  <PillInput
                    placeholder="Ciudad"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    editable={!busy}
                    maxLength={CITY_MAX}
                    autoCapitalize="words"
                  />
                )}
              />
            </Field>

            <Controller
              control={control}
              name="bio"
              render={({ field }) => (
                <Field
                  label="Biografía"
                  error={errors.bio?.message}
                  hint={`${field.value.length}/${BIO_MAX}`}
                >
                  <PillInput
                    placeholder="Cuéntanos sobre ti"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    editable={!busy}
                    maxLength={BIO_MAX}
                    multiline
                    style={styles.bio}
                  />
                </Field>
              )}
            />

            <Controller
              control={control}
              name="genres"
              render={({ field }) => {
                const toggle = (genre: (typeof MUSIC_GENRES)[number]['value']) => {
                  if (busy) return;
                  if (field.value.includes(genre)) field.onChange(field.value.filter((g) => g !== genre));
                  else if (field.value.length < MAX_GENRES) field.onChange(normalizeGenres([...field.value, genre]));
                };
                return (
                  <Field
                    label="Géneros"
                    error={errors.genres?.message}
                    hint={`${field.value.length}/${MAX_GENRES}`}
                  >
                    <View style={styles.chips}>
                      {MUSIC_GENRES.map((g) => (
                        <PillButton
                          key={g.value}
                          label={g.label}
                          selected={field.value.includes(g.value)}
                          onPress={() => toggle(g.value)}
                        />
                      ))}
                    </View>
                  </Field>
                );
              }}
            />
          </>
        ) : (
          <>
            {profile.username ? <ProfileField label="Nombre de usuario" value={`@${profile.username}`} muted /> : null}
            {email ? <ProfileField label="Correo" value={email} muted /> : null}
          </>
        )}

        {update.isError ? (
          <Text style={[typography.body, styles.error]}>{toUserMessage(update.error)}</Text>
        ) : null}

        <CtaButton label="Guardar" loading={busy} disabled={!hasChanges} onPress={() => void onSubmit()} />
      </ScrollView>

      <ConfirmSheet
        visible={pendingLeave !== null}
        title="¿Descartar cambios?"
        message="Tienes cambios sin guardar. Si sales, se perderán."
        confirmLabel="Descartar"
        cancelLabel="Seguir editando"
        onConfirm={discard}
        onCancel={() => setPendingLeave(null)}
      />
    </View>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={typography.bodyLarge}>{label}</Text>
        {hint ? <Text style={[typography.body, styles.hint]}>{hint}</Text> : null}
      </View>
      {children}
      {error ? <Text style={[typography.body, styles.error]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 24 },
  content: { paddingHorizontal: 16, gap: 24 },
  field: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  hint: { color: 'rgba(12, 12, 13, 0.6)' },
  error: { color: colors.danger },
  center: { textAlign: 'center' },
  bio: { borderRadius: 24, minHeight: 112, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
