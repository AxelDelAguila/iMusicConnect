import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatDay, startOfDay } from '../date-filter';

interface Props {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  /** Días anteriores a este no se pueden elegir. */
  minimumDate: Date;
  placeholder: string;
}

/** Selector de un día (sin hora) para los filtros del mapa. */
export function DateField({ label, value, onChange, minimumDate, placeholder }: Props) {
  const isIOS = Platform.OS === 'ios';
  const pick = (date: Date) => onChange(startOfDay(date < minimumDate ? minimumDate : date));

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {isIOS && value ? (
          <DateTimePicker
            value={value}
            mode="date"
            display="compact"
            locale="es-ES"
            minimumDate={minimumDate}
            onValueChange={(_e, date) => pick(date)}
          />
        ) : (
          <Pressable
            style={[styles.button, value && styles.buttonActive]}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${value ? formatDay(value) : placeholder}`}
            onPress={() => {
              const initial = value ?? minimumDate;
              if (isIOS) {
                pick(initial);
              } else {
                DateTimePickerAndroid.open({
                  value: initial,
                  mode: 'date',
                  minimumDate,
                  onValueChange: (_e, date) => pick(date),
                });
              }
            }}
          >
            <Text style={[styles.buttonText, !value && styles.placeholder]}>
              {value ? formatDay(value) : placeholder}
            </Text>
          </Pressable>
        )}
        {value && (
          <Pressable onPress={() => onChange(null)} accessibilityLabel={`Quitar ${label}`} hitSlop={8}>
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// Estilo del diseño final: pastilla blanca como los chips «marcados» de los filtros
const styles = StyleSheet.create({
  container: { flex: 1, gap: 4 },
  label: typography.body,
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    borderRadius: 100,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  buttonActive: { backgroundColor: colors.card },
  buttonText: typography.bodyLarge,
  placeholder: { opacity: 0.6 },
  clear: { ...typography.bodyLarge, paddingHorizontal: 4 },
});
