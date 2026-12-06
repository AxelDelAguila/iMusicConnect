import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm, type FieldErrors } from 'react-hook-form';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CtaButton } from '@/components/ui/CtaButton';
import { PillButton } from '@/components/ui/PillButton';
import { MAX_GENRES, MUSIC_GENRES } from '@/constants/music-genres';
import { errorDetail, toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useCreateEvent } from '../api/create-event';
import { useMyOrganizers } from '../api/get-my-organizers';
import { createEventSchema, DESCRIPTION_MAX, TITLE_MAX, type CreateEventInput } from '../schemas/create-event';
import type { Organizer } from '../types/event';
import { ArtistLineupField, type LineupArtist } from './artist-lineup-field';
import { DateTimeField } from './date-time-field';
import { Divider, FieldError, formStyles, PLACEHOLDER, Section } from './form-ui';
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

// Formulario «Nuevo evento» con el estilo de «CREAR PUBLICACIÓN» (secciones con divisores,
// pastillas y botón claro al final).
export function CreateEventForm({ userId, onSuccess }: Props) {
  const insets = useSafeAreaInsets();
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
      genres: [],
      ticketUrl: '',
      price: '',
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

  // Errores de validación de campos que no tienen aviso propio (p. ej. organizador)
  const [invalidSummary, setInvalidSummary] = useState<string[]>([]);

  const onSubmit = handleSubmit(
    (input) => {
      setInvalidSummary([]);
      createEvent.mutate(input, {
        onSuccess,
        onError: (error) => console.error('[create_event]', error),
      });
    },
    (formErrors) => setInvalidSummary(collectMessages(formErrors)),
  );
  const submitError = createEvent.isError ? errorDetail(createEvent.error) : null;

  if (organizers.isLoading) {
    return <ActivityIndicator color={colors.ink} style={styles.loading} />;
  }

  if (!organizers.data?.length) {
    return (
      <Text style={[typography.bodyLarge, styles.empty]}>
        No gestionas ningún artista ni sala (necesitas rol owner o admin).
      </Text>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Section label="¿Quién organiza?">
        <OrganizerPicker organizers={organizers.data} value={organizer} onChange={selectOrganizer} disabled={busy} />
      </Section>
      <Divider />

      <Section label="Título" error={errors.title?.message}>
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, formStyles.input]}
              placeholder="Pon el título del evento"
              placeholderTextColor={PLACEHOLDER}
              maxLength={TITLE_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      <Section label="Descripción (opcional)">
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, formStyles.input, formStyles.multiline]}
              placeholder="Cuéntale a la gente de qué va"
              placeholderTextColor={PLACEHOLDER}
              multiline
              maxLength={DESCRIPTION_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      <Section label="Fecha">
        <View style={styles.dates}>
          <Controller
            control={control}
            name="startsAt"
            render={({ field }) => (
              <DateTimeField
                label="Inicio"
                value={field.value}
                minimumDate={new Date()}
                disabled={busy}
                onChange={(d) => d && field.onChange(d)}
              />
            )}
          />
          <Controller
            control={control}
            name="endsAt"
            render={({ field }) => (
              <DateTimeField
                label="Fin (opcional)"
                value={field.value}
                minimumDate={startsAt}
                clearable
                disabled={busy}
                onChange={field.onChange}
              />
            )}
          />
        </View>
        {errors.startsAt?.message ? <FieldError message={errors.startsAt.message} /> : null}
        {errors.endsAt?.message ? <FieldError message={errors.endsAt.message} /> : null}
      </Section>
      <Divider />

      <Section label="Lugar" error={errors.address?.message ?? errors.venueId?.message}>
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
                  disabled={busy}
                />
              )}
            />
          )}
        />
      </Section>
      <Divider />

      <ArtistLineupField
        main={main}
        mainEditable={organizer?.type === 'venue'}
        onChangeMain={selectMain}
        extras={extras}
        onChangeExtras={selectExtras}
        mainError={errors.mainArtistId?.message}
        extrasError={errors.extraArtistIds?.message}
        disabled={busy}
      />
      <Divider />

      <Section label={`Géneros (opcional, máximo ${MAX_GENRES})`} error={errors.genres?.message}>
        <Controller
          control={control}
          name="genres"
          render={({ field }) => {
            const toggle = (genre: (typeof MUSIC_GENRES)[number]['value']) => {
              if (busy) return;
              if (field.value.includes(genre)) field.onChange(field.value.filter((g) => g !== genre));
              else if (field.value.length < MAX_GENRES) field.onChange([...field.value, genre]);
            };
            return (
              <View style={formStyles.chips}>
                {MUSIC_GENRES.map((g) => (
                  <PillButton
                    key={g.value}
                    label={g.label}
                    selected={field.value.includes(g.value)}
                    onPress={() => toggle(g.value)}
                  />
                ))}
              </View>
            );
          }}
        />
      </Section>
      <Divider />

      <Section label="Precio" error={errors.price?.message}>
        <Controller
          control={control}
          name="price"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, formStyles.input]}
              placeholder="En €, 0 si es gratis"
              placeholderTextColor={PLACEHOLDER}
              keyboardType="decimal-pad"
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      <Section label="Enlace de entradas (opcional)" error={errors.ticketUrl?.message}>
        <Controller
          control={control}
          name="ticketUrl"
          render={({ field }) => (
            <TextInput
              style={[typography.bodyLarge, formStyles.input]}
              placeholder="https://"
              placeholderTextColor={PLACEHOLDER}
              autoCapitalize="none"
              keyboardType="url"
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Section>
      <Divider />

      {invalidSummary.length > 0 ? (
        <View style={styles.errorBox}>
          <Text style={[typography.bodyMedium, styles.errorText]}>Revisa estos campos:</Text>
          {invalidSummary.map((line) => (
            <Text key={line} style={[typography.body, styles.errorText]}>
              • {line}
            </Text>
          ))}
        </View>
      ) : null}
      {createEvent.isError ? (
        <View style={styles.errorBox}>
          <Text style={[typography.bodyMedium, styles.errorText]}>{toUserMessage(createEvent.error)}</Text>
          {submitError ? <Text style={[typography.body, styles.errorText]} selectable>{submitError}</Text> : null}
        </View>
      ) : null}
      <CtaButton
        label="Crear evento"
        variant="light"
        loading={busy}
        disabled={!organizer}
        onPress={() => void onSubmit()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 24 },
  dates: { gap: 12 },
  loading: { marginTop: 32 },
  empty: { paddingHorizontal: 16 },
  errorBox: { gap: 4, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.85)' },
  errorText: { color: colors.danger },
});

// Nombre visible de cada campo del esquema, para el resumen de errores
const FIELD_LABELS: Record<string, string> = {
  organizer: 'Organizador',
  title: 'Título',
  description: 'Descripción',
  startsAt: 'Inicio',
  endsAt: 'Fin',
  venueId: 'Lugar',
  venueName: 'Nombre del lugar',
  address: 'Lugar',
  mainArtistId: 'Artista principal',
  extraArtistIds: 'Artistas adicionales',
  ticketUrl: 'Enlace de entradas',
  price: 'Precio',
  genres: 'Géneros',
};

// Recorre los errores de react-hook-form (también los anidados, p. ej. organizer.id)
function collectMessages(formErrors: FieldErrors<CreateEventInput>): string[] {
  const lines: string[] = [];
  const visit = (node: unknown, field: string) => {
    if (!node || typeof node !== 'object') return;
    const message = (node as { message?: unknown }).message;
    if (typeof message === 'string' && message) {
      lines.push(`${FIELD_LABELS[field] ?? field}: ${message}`);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key !== 'ref') visit(child, field);
    }
  };
  for (const [field, node] of Object.entries(formErrors)) visit(node, field);
  return [...new Set(lines)];
}
