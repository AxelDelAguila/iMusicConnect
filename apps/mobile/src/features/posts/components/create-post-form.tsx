import { zodResolver } from '@hookform/resolvers/zod';
import type { ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LinkIcon, MusicNoteIcon } from '@/components/icons/FormIcons';
import { BackIcon } from '@/components/icons/UiIcons';
import { CtaButton } from '@/components/ui/CtaButton';
import { PillButton } from '@/components/ui/PillButton';
import { errorDetail, toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useCreatePost } from '../api/create-post';
import { useLinkableEvents } from '../api/get-linkable-events';
import { createPostSchema, POST_MESSAGE_MAX, POST_TITLE_MAX, type CreatePostInput } from '../schemas/create-post';
import type { PostAuthor } from '../types/post';
import { MediaPicker } from './media-picker';

type Props = {
  // En nombre de quién se publica: un artista o una sala
  author: Pick<PostAuthor, 'type' | 'id'>;
  onSuccess: () => void;
};

const PLACEHOLDER = 'rgba(12, 12, 13, 0.6)';

// Formulario «CREAR PUBLICACIÓN» del diseño: título, mensaje, imágenes, audio y enlace
// (estos dos se ven pero aún no funcionan) y, fuera del diseño, vincular a un evento.
export function CreatePostForm({ author, onSuccess }: Props) {
  const createPost = useCreatePost();
  const events = useLinkableEvents(author);
  const insets = useSafeAreaInsets();

  const { control, handleSubmit, formState: { errors } } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { title: '', body: '', media: [], eventId: null },
  });

  const busy = createPost.isPending;

  const onSubmit = handleSubmit((input) =>
    createPost.mutate(
      { author, input },
      {
        onSuccess,
        // El detalle técnico va a la consola; al usuario solo se le muestra toUserMessage
        onError: (error) => console.error('[create_post]', errorDetail(error) ?? error),
      },
    ),
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Section label="Título" error={errors.title?.message}>
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, styles.input]}
              placeholder="Pon el título de tu publicación"
              placeholderTextColor={PLACEHOLDER}
              maxLength={POST_TITLE_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      <Section label="Mensaje" error={errors.body?.message}>
        <Controller
          control={control}
          name="body"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, styles.input, styles.message]}
              placeholder="Qué le quieres decir a la gente"
              placeholderTextColor={PLACEHOLDER}
              multiline
              maxLength={POST_MESSAGE_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      <Section label="Agregar imágenes" error={errors.media?.message}>
        <Controller
          control={control}
          name="media"
          render={({ field }) => <MediaPicker value={field.value} onChange={field.onChange} disabled={busy} />}
        />
      </Section>
      <Divider />

      {/* En el diseño, pero aún sin función: se ven desactivados */}
      <DisabledRow icon={<MusicNoteIcon />} label="Agregar audio" />
      <Divider />
      <DisabledRow icon={<LinkIcon />} label="Agregar enlace" />
      <Divider />

      {/* No está en el diseño: se mantiene a petición. Solo si hay eventos que vincular */}
      {events.data?.length ? (
        <>
          <Section label="Vincular a un evento (opcional)">
            <Controller
              control={control}
              name="eventId"
              render={({ field }) => (
                <View style={styles.chips}>
                  {events.data.map((ev) => {
                    const selected = field.value === ev.id;
                    return (
                      <PillButton
                        key={ev.id}
                        label={`${ev.title} · ${new Date(ev.starts_at).toLocaleDateString('es-ES')}`}
                        selected={selected}
                        onPress={() => !busy && field.onChange(selected ? null : ev.id)}
                      />
                    );
                  })}
                </View>
              )}
            />
          </Section>
          <Divider />
        </>
      ) : null}

      {createPost.isError ? (
        <Text style={[typography.body, styles.error]}>{toUserMessage(createPost.error)}</Text>
      ) : null}
      <CtaButton label="Publicar" variant="light" loading={busy} onPress={() => void onSubmit()} />
    </ScrollView>
  );
}

function Section({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={typography.bodyLarge}>{label}</Text>
      {children}
      {error ? <Text style={[typography.body, styles.error]}>{error}</Text> : null}
    </View>
  );
}

function DisabledRow({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <View style={[styles.row, styles.disabled]} accessibilityState={{ disabled: true }}>
      {icon}
      <Text style={[typography.bodyLarge, styles.flex]}>{label}</Text>
      <View style={styles.chevron}>
        <BackIcon />
      </View>
    </View>
  );
}

// «divisor»: línea blanca translúcida
function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 24 },
  flex: { flex: 1 },
  section: { gap: 8 },
  input: { paddingVertical: 0 },
  message: { minHeight: 56, textAlignVertical: 'top' },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  disabled: { opacity: 0.5 },
  chevron: { transform: [{ scaleX: -1 }] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { color: colors.danger },
});
