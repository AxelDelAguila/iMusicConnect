import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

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
// Con tres iconos cada hueco mide 86 px y la activa se pinta fija; con cualquier otro
// número (2 en la sala, 4 en artista con «Opciones») las opciones se reparten el ancho
// y la marca blanca se desliza hasta el icono que se toca.
export function SegmentedControl<K extends string>({ options, value, onChange }: Props<K>) {
  const withIcons = options.some((option) => option.icon);
  const sliding = withIcons && options.length !== 3;
  const selectedIndex = Math.max(0, options.findIndex((option) => option.key === value));
  const [trackWidth, setTrackWidth] = useState(0);
  const segmentWidth = trackWidth / options.length;
  const [offset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(offset, {
      toValue: selectedIndex * segmentWidth,
      useNativeDriver: true,
      bounciness: 4,
      speed: 16,
    }).start();
  }, [offset, selectedIndex, segmentWidth]);

  return (
    <View
      style={[styles.track, withIcons && styles.trackIcons]}
      accessibilityRole="tablist"
      onLayout={sliding ? (e) => setTrackWidth(e.nativeEvent.layout.width) : undefined}
    >
      {sliding && trackWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[styles.indicator, { width: segmentWidth, transform: [{ translateX: offset }] }]}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            style={[
              styles.option,
              withIcons ? styles.optionIcon : styles.optionText,
              sliding && styles.optionSliding,
              selected && !sliding && styles.selected,
            ]}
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
  // Marca blanca deslizante (menos de tres iconos): ocupa una parte del ancho
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 100,
    backgroundColor: colors.card,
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
  optionSliding: {
    flex: 1,
    width: undefined,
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
