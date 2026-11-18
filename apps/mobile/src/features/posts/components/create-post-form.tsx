import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Button, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { toUserMessage } from '@/lib/errors';

import { useCreatePost } from '../api/create-post';
import { useLinkableEvents } from '../api/get-linkable-events';
import { createPostSchema, POST_BODY_MAX, type CreatePostInput } from '../schemas/create-post';
import { MediaPicker } from './media-picker';

type Props = {
  artistId: string;
  onSuccess: () => void;
};

export function CreatePostForm({ artistId, onSuccess }: Props) {
  const createPost = useCreatePost();
  const events = useLinkableEvents(artistId);

  const { control, handleSubmit, watch, formState: { errors } } = useForm<CreatePostInput>({
    resolver: zodResolver(createPostSchema),
    defaultValues: { body: '', media: [], eventId: null },
  });

  const bodyLength = watch('body').length;
  const busy = createPost.isPending;

  const onSubmit = handleSubmit((input) =>
    createPost.mutate({ artistId, input }, { onSuccess }),
  );

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Controller
        control={control}
        name="body"
        render={({ field }) => (
          <TextInput
            style={styles.body}
            placeholder="¿Qué quieres contar?"
            multiline
            maxLength={POST_BODY_MAX}
            editable={!busy}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Text style={styles.counter}>{bodyLength}/{POST_BODY_MAX}</Text>
      {errors.body && <Text style={styles.error}>{errors.body.message}</Text>}

      <Controller
        control={control}
        name="media"
        render={({ field }) => <MediaPicker value={field.value} onChange={field.onChange} disabled={busy} />}
      />
      {errors.media && <Text style={styles.error}>{errors.media.message ?? 'Archivos no válidos'}</Text>}

      {!!events.data?.length && (
        <View style={styles.section}>
          <Text style={styles.label}>Vincular a un evento (opcional)</Text>
          <Controller
            control={control}
            name="eventId"
            render={({ field }) => (
              <View style={styles.chips}>
                {events.data.map((ev) => {
                  const selected = field.value === ev.id;
                  return (
                    <Pressable
                      key={ev.id}
                      disabled={busy}
                      onPress={() => field.onChange(selected ? null : ev.id)}
                      style={[styles.chip, selected && styles.chipSelected]}
                    >
                      <Text style={selected && styles.chipTextSelected}>
                        {ev.title} · {new Date(ev.starts_at).toLocaleDateString()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>
      )}

      {createPost.isError && <Text style={styles.error}>{toUserMessage(createPost.error)}</Text>}

      {busy ? <ActivityIndicator /> : <Button title="Publicar" onPress={() => onSubmit()} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  body: { minHeight: 120, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end', color: '#888', fontSize: 12 },
  section: { gap: 8 },
  label: { fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1, borderColor: '#ccc' },
  chipSelected: { backgroundColor: '#111', borderColor: '#111' },
  chipTextSelected: { color: '#fff' },
  error: { color: '#c00' },
});
