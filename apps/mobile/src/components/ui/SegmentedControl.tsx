import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts } from '@/theme/typography';

export interface SegmentOption<K extends string> {
  key: K;
  // Texto («Próximos») o icono (selector de publicaciones)
  label?: string;
  icon?: ReactNode;
  accessibilityLabel?: string;
}

interface Props<K extends string> {
  options: SegmentOption<K>[];
  value: K;
  onChange: (key: K) => void;
}

// «selector» y «selector iconos» del diseño: cápsula translúcida con la opción activa en blanco.
export function SegmentedControl<K extends string>({ options, value, onChange }: Props<K>) {
  const withIcons = options.some((option) => option.icon);
  return (
    <View style={[styles.track, withIcons && styles.trackIcons]} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            style={[styles.option, withIcons ? styles.optionIcon : styles.optionText, selected && styles.selected]}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
          >
            {option.icon ?? <Text style={styles.label}>{option.label}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  // Con iconos, los tres huecos (86 px) van repartidos a lo ancho
  trackIcons: {
    justifyContent: 'space-between',
    gap: 0,
  },
  option: {
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  optionText: {
    flex: 1,
    height: 42,
  },
  optionIcon: {
    width: 86,
    height: 46,
  },
  selected: {
    backgroundColor: colors.card,
  },
  // «Texto semibold»: 16, tracking −3 %
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 17,
    letterSpacing: -0.48,
    color: colors.ink,
  },
});
