import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkIcon } from '@/components/icons/FormIcons';
import { BackIcon } from '@/components/icons/UiIcons';
import { CtaButton } from '@/components/ui/CtaButton';
import { useToast } from '@/components/ToastProvider';
import { toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';


import { useCreateSong } from '../api/create-song';
import {
  createSongSchema,
  SONG_TITLE_MAX,
  SONG_DESCRIPTION_MAX,
  type CreateSongInput,
  type CreateSongFormInput,
} from '../schemas/create-song';

import { AudioPicker } from './AudioPicker';

type Props = {
  artistId: string;
  onSuccess: () => void;
  onBusyChange: (busy: boolean) => void;
};

const PLACEHOLDER = 'rgba(12, 12, 13, 0.6)';

export function CreateSongForm({
  artistId,
  onSuccess,
  onBusyChange,
}: Props) {
  const createSong = useCreateSong(artistId);
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();

  const [audioLoading, setAudioLoading] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const submitting = useRef(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateSongFormInput, unknown, CreateSongInput>({
    resolver: zodResolver(createSongSchema),
    defaultValues: {
      title: '',
      description: '',
      spotifyUrl: '',
      audio: null,
    },
  });

  const busy = createSong.isPending;
  const disabled = busy || audioLoading;

  useEffect(() => {
  onBusyChange(disabled);
}, [disabled, onBusyChange]);

  const onSubmit = handleSubmit(async (input) => {
    if (submitting.current || audioLoading) return;

    submitting.current = true;

    try {
      await createSong.mutateAsync(input);
      showToast('Canción publicada correctamente');
      onSuccess();
    } catch {
      // El error se muestra debajo del formulario.
    } finally {
      submitting.current = false;
    }
  });

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { paddingBottom: insets.bottom + 24 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Section label="Título" error={errors.title?.message}>
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, styles.input]}
              placeholder="Pon el título de tu canción"
              placeholderTextColor={PLACEHOLDER}
              maxLength={SONG_TITLE_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>

      <Divider />

      <Section
        label="Descripción (opcional)"
        error={errors.description?.message}
      >
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextInput
              style={[
                typography.bodyLarge,
                styles.input,
                styles.message,
              ]}
              placeholder="Qué le quieres contar a la gente"
              placeholderTextColor={PLACEHOLDER}
              multiline
              maxLength={SONG_DESCRIPTION_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>

      <Divider />

      <View style={styles.section}>
        <Controller
          control={control}
          name="audio"
          render={({ field }) => (
            <AudioPicker
              value={field.value}
              onChange={field.onChange}
              onLoadingChange={setAudioLoading}
              disabled={busy}
            />
          )}
        />

        {errors.audio ? (
          <Text style={[typography.body, styles.error]}>
            {errors.audio.message ?? 'El archivo de audio no es válido.'}
          </Text>
        ) : null}
      </View>

      <Divider />

      <View style={styles.section}>
        <Pressable
          style={[styles.row, busy && styles.disabled]}
          onPress={() => setShowSpotify((previous) => !previous)}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ expanded: showSpotify }}
        >
          <LinkIcon />

          <Text style={[typography.bodyLarge, styles.flex]}>
            Agregar enlace de Spotify
          </Text>

          <View
            style={
              showSpotify
                ? styles.chevronDown
                : styles.chevron
            }
          >
            <BackIcon />
          </View>
        </Pressable>

        <Controller
          control={control}
          name="spotifyUrl"
          render={({ field }) => (
            <>
              {showSpotify || errors.spotifyUrl ? (
                <>
                  <Text style={[typography.body, styles.muted]}>
                    Opcional · Enlace a la canción completa
                  </Text>

                  <TextInput
                    style={[typography.bodyLarge, styles.input]}
                    placeholder="https://open.spotify.com/track/..."
                    placeholderTextColor={PLACEHOLDER}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                    editable={!busy}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                </>
              ) : field.value ? (
                <Text
                  style={[typography.body, styles.muted]}
                  numberOfLines={1}
                >
                  {field.value}
                </Text>
              ) : null}
            </>
          )}
        />

        {errors.spotifyUrl?.message ? (
          <Text style={[typography.body, styles.error]}>
            {errors.spotifyUrl.message}
          </Text>
        ) : null}
      </View>

      <Divider />

      {createSong.isError ? (
        <Text style={[typography.body, styles.error]}>
          {toUserMessage(createSong.error)}
        </Text>
      ) : null}

      <CtaButton
        label="Publicar"
        variant="light"
        loading={busy}
        disabled={disabled}
        onPress={() => void onSubmit()}
      />
    </ScrollView>
  );
}

function Section({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={typography.bodyLarge}>{label}</Text>
      {children}

      {error ? (
        <Text style={[typography.body, styles.error]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 24 },
  flex: { flex: 1 },
  section: { gap: 8 },
  input: { paddingVertical: 0 },
  message: { minHeight: 56, textAlignVertical: 'top' },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chevron: { transform: [{ scaleX: -1 }] },
  chevronDown: { transform: [{ rotate: '-90deg' }] },
  disabled: { opacity: 0.5 },
  muted: { color: PLACEHOLDER },
  error: { color: colors.danger },
});