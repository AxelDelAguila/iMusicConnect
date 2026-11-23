import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { toUserMessage } from '@/lib/errors';

import { useCreateEvent } from '../api/create-event';
import { useMyOrganizers } from '../api/get-my-organizers';
import { GenrePicker } from '@/features/genres/components/GenrePicker';

import { createEventSchema, DESCRIPTION_MAX, TITLE_MAX, type CreateEventInput } from '../schemas/create-event';
import type { Organizer } from '../types/event';
import { ArtistLineupField, type LineupArtist } from './artist-lineup-field';
import { DateTimeField } from './date-time-field';
import { OrganizerPicker } from './organizer-picker';
import { VenueField } from './venue-field';

type Props = {
  userId: string;
  onSuccess: (eventId: string) => void;
};

const tomorrowAt21 = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(21, 0, 0, 0);
  return d;
};

export function CreateEventForm({ userId, onSuccess }: Props) {
  const organizers = useMyOrganizers(userId);
  const createEvent = useCreateEvent();
  const busy = createEvent.isPending;

  // Nombres para la UI; el formulario solo guarda ids
  const [organizer, setOrganizer] = useState<Organizer | null>(null);
  const [venue, setVenue] = useState<{ id: string; name: string } | null>(null);
  const [main, setMain] = useState<LineupArtist | null>(null);
  const [extras, setExtras] = useState<LineupArtist[]>([]);

  const { control, handleSubmit, setValue, watch, formState: { errors, isSubmitted } } = useForm<CreateEventInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      title: '',
      description: '',
      startsAt: tomorrowAt21(),
      endsAt: null,
      venueId: null,
      venueName: '',
      address: '',
      mainArtistId: null,
      extraArtistIds: [],
      ticketUrl: '',
      price: '',
      genre: null,
      genreOther: '',
    },
  });

  // Revalida en vivo solo tras el primer intento de envío
  const opts = { shouldValidate: isSubmitted };

  const selectOrganizer = (o: Organizer) => {
    setOrganizer(o);
    setValue('organizer', { type: o.type, id: o.id }, opts);

    if (o.type === 'artist') {
      // El artista organizador es el principal; el lugar se elige aparte
      selectMain({ id: o.id, name: o.name });
      selectVenue(null);
    } else {
      // La sala organizadora es el lugar; el principal es opcional
      selectVenue({ id: o.id, name: o.name });
      selectMain(null);
    }
    selectExtras(extras.filter((a) => a.id !== o.id));
  };

  const selectVenue = (v: typeof venue) => {
    setVenue(v);
    setValue('venueId', v?.id ?? null, opts);
  };
  const selectMain = (a: LineupArtist | null) => {
    setMain(a);
    setValue('mainArtistId', a?.id ?? null, opts);
  };
  const selectExtras = (list: LineupArtist[]) => {
    setExtras(list);
    setValue('extraArtistIds', list.map((a) => a.id), opts);
  };

  // Preselecciona el primer organizador
  useEffect(() => {
    if (!organizer && organizers.data?.length) selectOrganizer(organizers.data[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizers.data]);

  const startsAt = watch('startsAt');

  const onSubmit = handleSubmit((input) => createEvent.mutate(input, { onSuccess }));

  if (!organizers.isLoading && !organizers.data?.length) {
    return (
      <View style={styles.container}>
        <OrganizerPicker organizers={organizers.data} isLoading={false} value={null} onChange={selectOrganizer} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <OrganizerPicker
        organizers={organizers.data}
        isLoading={organizers.isLoading}
        value={organizer}
        onChange={selectOrganizer}
        disabled={busy}
      />

      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <TextInput style={styles.input} placeholder="Título del evento" maxLength={TITLE_MAX} editable={!busy}
            value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )}
      />
      {errors.title && <Text style={styles.error}>{errors.title.message}</Text>}

      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <TextInput style={[styles.input, styles.multiline]} placeholder="Descripción (opcional)" multiline
            maxLength={DESCRIPTION_MAX} editable={!busy} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )}
      />

      <Controller
        control={control}
        name="startsAt"
        render={({ field }) => (
          <DateTimeField label="Inicio" value={field.value} minimumDate={new Date()} disabled={busy}
            onChange={(d) => d && field.onChange(d)} error={errors.startsAt?.message} />
        )}
      />
      <Controller
        control={control}
        name="endsAt"
        render={({ field }) => (
          <DateTimeField label="Fin (opcional)" value={field.value} minimumDate={startsAt} clearable disabled={busy}
            onChange={field.onChange} error={errors.endsAt?.message} />
        )}
      />

      <Controller
        control={control}
        name="venueName"
        render={({ field: nameField }) => (
          <Controller
            control={control}
            name="address"
            render={({ field: addressField }) => (
              <VenueField
                fixedVenueName={organizer?.type === 'venue' ? organizer.name : undefined}
                selected={venue}
                onSelect={selectVenue}
                venueName={nameField.value}
                address={addressField.value}
                onChangeVenueName={nameField.onChange}
                onChangeAddress={addressField.onChange}
                error={errors.address?.message ?? errors.venueId?.message}
                disabled={busy}
              />
            )}
          />
        )}
      />

      <ArtistLineupField
        main={main}
        mainEditable={organizer?.type === 'venue'}
        onChangeMain={selectMain}
        extras={extras}
        onChangeExtras={selectExtras}
        error={errors.extraArtistIds?.message ?? errors.mainArtistId?.message}
        disabled={busy}
      />

      <Controller
        control={control}
        name="ticketUrl"
        render={({ field }) => (
          <TextInput style={styles.input} placeholder="Enlace de entradas (opcional)" autoCapitalize="none"
            keyboardType="url" editable={!busy} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )}
      />
      {errors.ticketUrl && <Text style={styles.error}>{errors.ticketUrl.message}</Text>}

      <Controller
        control={control}
        name="price"
        render={({ field }) => (
          <TextInput style={styles.input} placeholder="Precio en € (0 si es gratis)" keyboardType="decimal-pad"
            editable={!busy} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} />
        )}
      />
      {errors.price && <Text style={styles.error}>{errors.price.message}</Text>}

      <Controller
        control={control}
        name="genre"
        render={({ field }) => (
          <Controller
            control={control}
            name="genreOther"
            render={({ field: otherField }) => (
              <GenrePicker
                value={field.value}
                onChange={(genre) => {
                  field.onChange(genre);
                  // Al cambiar de "Otro" a un género de la lista, lo escrito se descarta
                  if (genre !== 'otro') otherField.onChange('');
                }}
                otherText={otherField.value}
                onChangeOtherText={otherField.onChange}
                error={errors.genre?.message}
                otherError={errors.genreOther?.message}
                disabled={busy}
              />
            )}
          />
        )}
      />
      {createEvent.isError && <Text style={styles.error}>{toUserMessage(createEvent.error)}</Text>}

      {busy ? <ActivityIndicator /> : <Button title="Crear evento" onPress={() => onSubmit()} disabled={!organizer} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  error: { color: '#c00' },
});
