import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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

const styles = StyleSheet.create({
  container: { flex: 1, gap: 4 },
  label: { fontSize: 12, color: '#5B6170' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D9DCE3',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonActive: { borderColor: '#2F2F3A' },
  buttonText: { fontSize: 14, color: '#1F2430' },
  placeholder: { color: '#8A8F9C' },
  clear: { fontSize: 14, color: '#5B6170' },
});
