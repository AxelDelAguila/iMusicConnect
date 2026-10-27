import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  clearable?: boolean;
  error?: string;
  disabled?: boolean;
};

const format = (d: Date) =>
  d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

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

export function DateTimeField({ label, value, onChange, minimumDate, clearable, error, disabled }: Props) {
  const isIOS = Platform.OS === 'ios';

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.row}>
        {isIOS && value ? (
          <DateTimePicker
            value={value}
            mode="datetime"
            display="compact"
            minimumDate={minimumDate}
            disabled={disabled}
            onValueChange={(_e, date) => onChange(date)}
          />
        ) : (
          <Pressable
            disabled={disabled}
            style={styles.button}
            onPress={() => {
              const initial = value ?? defaultDate(minimumDate);
              if (isIOS) onChange(initial);
              else openAndroid(initial, minimumDate, onChange);
            }}
          >
            <Text>{value ? format(value) : 'Elegir fecha y hora'}</Text>
          </Pressable>
        )}

        {clearable && value && (
          <Pressable disabled={disabled} onPress={() => onChange(null)} accessibilityLabel={`Quitar ${label}`}>
            <Text style={styles.clear}>Quitar</Text>
          </Pressable>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  button: { paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: '#ccc', borderRadius: 8 },
  clear: { color: '#c00' },
  error: { color: '#c00' },
});
