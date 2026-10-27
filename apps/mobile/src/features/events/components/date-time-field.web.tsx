// TEMPORAL (web): @react-native-community/datetimepicker no soporta web.
// Metro usa este archivo solo en el navegador; iOS/Android usan date-time-field.tsx.
// Eliminar cuando se vuelva a probar en móvil (tras subir a Expo SDK 58).
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  clearable?: boolean;
  error?: string;
  disabled?: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');

// Date → "YYYY-MM-DDTHH:mm" en hora local (formato de <input type="datetime-local">)
const toInputValue = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function DateTimeField({ label, value, onChange, minimumDate, clearable, error, disabled }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.row}>
        <input
          type="datetime-local"
          disabled={disabled}
          value={value ? toInputValue(value) : ''}
          min={minimumDate ? toInputValue(minimumDate) : undefined}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value) : null)}
          style={{ padding: 10, borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
        />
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
  clear: { color: '#c00' },
  error: { color: '#c00' },
});
