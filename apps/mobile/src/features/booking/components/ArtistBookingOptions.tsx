import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { updateBookingAvailability } from '../api/update-booking-availability';

interface Props {
  artistId: string;
  // Disponibilidad actual según la ficha (is_available_for_booking)
  initialAvailable: boolean;
}

// Pestaña «Opciones» del perfil propio (solo owner/admin): permite activar o
// desactivar las solicitudes de contratación. El cambio es optimista: si
// Supabase lo rechaza, el interruptor vuelve a su estado anterior.
export function ArtistBookingOptions({ artistId, initialAvailable }: Props) {
  const [available, setAvailable] = useState(initialAvailable);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Si el perfil se refresca y trae otro valor guardado, quien monta la pestaña
  // cambia la key y este componente se remonta con el dato nuevo.
  async function handleToggle(next: boolean) {
    if (saving) return;
    const previous = available;
    setAvailable(next);
    setSaving(true);
    setError(null);
    try {
      await updateBookingAvailability(artistId, next);
    } catch {
      setAvailable(previous);
      setError('No se ha podido guardar el cambio. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[postCardFrame, styles.card]}>
      <View style={styles.row}>
        <Text style={[typography.bodyLarge, styles.flex]}>Solicitudes de contratación</Text>
        <Switch
          value={available}
          onValueChange={(next) => void handleToggle(next)}
          disabled={saving}
          trackColor={{ false: 'rgba(12, 12, 13, 0.25)', true: colors.brand02 }}
          thumbColor={colors.white}
          accessibilityRole="switch"
          accessibilityLabel="Permitir solicitudes de contratación"
          accessibilityState={{ checked: available, disabled: saving }}
        />
      </View>
      <Text style={typography.body}>
        Si desactivas esta opción, el botón «Contratar artista» dejará de aparecer en tu ficha
        pública y no recibirás nuevas solicitudes.
      </Text>
      {error ? <Text style={[typography.body, styles.error]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 16 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  error: { color: colors.danger },
});
