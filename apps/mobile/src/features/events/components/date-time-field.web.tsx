// TEMPORAL (web): @react-native-community/datetimepicker no soporta web.
// Metro usa este archivo solo en el navegador; iOS/Android usan date-time-field.tsx.
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

type Props = {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  minimumDate?: Date;
  clearable?: boolean;
  disabled?: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');

// Date → "YYYY-MM-DDTHH:mm" en hora local (formato de <input type="datetime-local">)
const toInputValue = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function DateTimeField({ label, value, onChange, minimumDate, clearable, disabled }: Props) {
  return (
    <View style={styles.container}>
      <Text style={typography.body}>{label}</Text>
      <View style={styles.row}>
        <input
          type="datetime-local"
          aria-label={label}
          disabled={disabled}
          value={value ? toInputValue(value) : ''}
          min={minimumDate ? toInputValue(minimumDate) : undefined}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value) : null)}
          style={{
            flex: 1,
            minWidth: 0,
            height: 40,
            boxSizing: 'border-box',
            padding: '0 16px',
            borderRadius: 100,
            border: 'none',
            outline: 'none',
            backgroundColor: value ? colors.card : 'rgba(255, 255, 255, 0.5)',
            color: colors.ink,
            fontFamily: fonts.regular,
            fontSize: 16,
          }}
        />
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
});
