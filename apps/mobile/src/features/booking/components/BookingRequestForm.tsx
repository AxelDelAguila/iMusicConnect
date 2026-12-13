import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CtaButton } from '@/components/ui/CtaButton';
import { useToast } from '@/components/ToastProvider';
import { DateTimeField } from '@/features/events/components/date-time-field';
import { Divider, FieldError, PLACEHOLDER, Section, formStyles } from '@/features/events/components/form-ui';

import { sendBookingRequest } from '../api/send-booking-request';
import {
  bookingRequestSchema,
  BOOKING_MESSAGE_MAX,
  parseBudget,
  type BookingRequestFormInput,
  type BookingRequestInput,
} from '../schemas/booking-request';

interface Props {
  artistId: string;
  artistName: string;
  // Correo de la sesión, para precargarlo en el campo de contacto
  initialEmail?: string;
  onSuccess: () => void;
  onBusyChange: (busy: boolean) => void;
}

// Formulario «Contratar a <artista>»: recoge los datos y los envía al servidor
// (mock de correo). Los errores de validación aparecen junto a su campo;
// si el envío falla, el aviso queda sobre el botón y los datos se conservan.
export function BookingRequestForm({
  artistId,
  artistName,
  initialEmail,
  onSuccess,
  onBusyChange,
}: Props) {
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingRequestFormInput, unknown, BookingRequestInput>({
    resolver: zodResolver(bookingRequestSchema),
    defaultValues: {
      name: '',
      contactEmail: initialEmail ?? '',
      eventDate: null,
      budget: '',
      message: '',
    },
  });

  useEffect(() => {
    onBusyChange(busy);
  }, [busy, onBusyChange]);

  const onSubmit = handleSubmit(async (values) => {
    if (busy) return;
    setBusy(true);
    setSubmitError(null);
    try {
      await sendBookingRequest({
        artistId,
        name: values.name,
        contactEmail: values.contactEmail,
        eventDate: values.eventDate.toISOString(),
        budget: parseBudget(values.budget),
        message: values.message,
      });
      showToast('Solicitud enviada correctamente');
      onSuccess();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'No se ha podido enviar la solicitud. Inténtalo de nuevo.',
      );
    } finally {
      setBusy(false);
    }
  });

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Section label="Nombre" error={errors.name?.message}>
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <TextInput
              style={[styles.textInput, formStyles.input]}
              placeholder="Tu nombre"
              placeholderTextColor={PLACEHOLDER}
              maxLength={80}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              accessibilityLabel="Nombre"
            />
          )}
        />
      </Section>

      <Divider />

      <Section label="Correo de contacto" error={errors.contactEmail?.message}>
        <Controller
          control={control}
          name="contactEmail"
          render={({ field }) => (
            <TextInput
              style={[styles.textInput, formStyles.input]}
              placeholder="tu@correo.com"
              placeholderTextColor={PLACEHOLDER}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              accessibilityLabel="Correo de contacto"
            />
          )}
        />
      </Section>

      <Divider />

      <Controller
        control={control}
        name="eventDate"
        render={({ field }) => (
          <>
            <DateTimeField
              label="Fecha del evento"
              value={field.value}
              onChange={field.onChange}
              minimumDate={new Date()}
              disabled={busy}
            />
            {errors.eventDate?.message ? <FieldError message={errors.eventDate.message} /> : null}
          </>
        )}
      />

      <Divider />

      <Section label="Presupuesto estimado" error={errors.budget?.message}>
        <Controller
          control={control}
          name="budget"
          render={({ field }) => (
            <TextInput
              style={[styles.textInput, formStyles.input]}
              placeholder="Por ejemplo 450"
              placeholderTextColor={PLACEHOLDER}
              keyboardType="decimal-pad"
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              accessibilityLabel="Presupuesto estimado en euros"
            />
          )}
        />
      </Section>

      <Divider />

      <Section label={`Mensaje para ${artistName}`} error={errors.message?.message}>
        <Controller
          control={control}
          name="message"
          render={({ field }) => (
            <TextInput
              style={[styles.textInput, formStyles.input, formStyles.multiline]}
              placeholder="Cuéntale qué tienes en mente: tipo de evento, lugar, duración…"
              placeholderTextColor={PLACEHOLDER}
              multiline
              maxLength={BOOKING_MESSAGE_MAX}
              editable={!busy}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              accessibilityLabel={`Mensaje para ${artistName}`}
            />
          )}
        />
      </Section>

      <Divider />

      {submitError ? <FieldError message={submitError} /> : null}

      <CtaButton
        label="Enviar solicitud"
        variant="light"
        loading={busy}
        disabled={busy}
        onPress={() => void onSubmit()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 24 },
  textInput: { paddingVertical: 0 },
});
