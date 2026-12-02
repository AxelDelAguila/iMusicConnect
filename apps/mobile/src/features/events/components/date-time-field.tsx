import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formStyles } from './form-ui';

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  clearable?: boolean;
  disabled?: boolean;
};

const format = (d: Date) =>
  d.toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const defaultDate = (min?: Date) => {
  const d = new Date(Math.max(Date.now(), min?.getTime() ?? 0) + 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  return d;
};

// Android no tiene modo "datetime": se abre fecha y, al confirmar, hora.
function openAndroid(initial: Date, minimumDate: Date | undefined, onChange: (d: Date) => void) {
  DateTimePickerAndroid.open({
    value: initial,
    mode: 'date',
    minimumDate,
    onValueChange: (_e, date) => {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'time',
        is24Hour: true,
        onValueChange: (_e2, time) => onChange(time),
      });
    },
  });
}

// Fecha y hora en pastilla (como las fechas de los filtros del mapa)
export function DateTimeField({ label, value, onChange, minimumDate, clearable, disabled }: Props) {
  const isIOS = Platform.OS === 'ios';

  return (
    <View style={styles.container}>
      <Text style={typography.body}>{label}</Text>
      <View style={styles.row}>
        {isIOS && value ? (
          <DateTimePicker
            value={value}
            mode="datetime"
            display="compact"
            locale="es-ES"
            minimumDate={minimumDate}
            disabled={disabled}
            onValueChange={(_e, date) => onChange(date)}
          />
        ) : (
          <Pressable
            disabled={disabled}
            style={[formStyles.pillInput, styles.button, value && styles.buttonActive]}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${value ? format(value) : 'elegir fecha y hora'}`}
            onPress={() => {
              const initial = value ?? defaultDate(minimumDate);
              if (isIOS) onChange(initial);
              else openAndroid(initial, minimumDate, onChange);
            }}
          >
            <Text style={[typography.bodyLarge, !value && styles.placeholder]}>
              {value ? format(value) : 'Elegir fecha y hora'}
            </Text>
          </Pressable>
        )}

        {clearable && value ? (
          <Pressable disabled={disabled} onPress={() => onChange(null)} accessibilityLabel={`Quitar ${label}`} hitSlop={8}>
            <Text style={typography.bodyLarge}>✕</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: { flex: 1, justifyContent: 'center' },
  buttonActive: { backgroundColor: colors.card },
  placeholder: { opacity: 0.6 },
});
