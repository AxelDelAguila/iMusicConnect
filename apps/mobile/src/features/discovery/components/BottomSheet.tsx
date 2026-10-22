import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';

interface Props {
  height: number;
  /** Cuando pasa a true, la hoja se desliza hacia abajo y al terminar llama a onClosed. */
  closing: boolean;
  /** La hoja ya ha terminado de deslizarse fuera de la pantalla: se puede quitar. */
  onClosed: () => void;
  /** Parte superior, siempre visible; arrastrarla hacia abajo cierra la hoja. */
  header: ReactNode;
  children: ReactNode;
}

/** Hoja inferior a media pantalla: entra y sale deslizándose, y se cierra arrastrando la cabecera. */
export function BottomSheet({ height, closing, onClosed, header, children }: Props) {
  const translateY = useRef(new Animated.Value(height)).current; // empieza fuera de la pantalla
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const heightRef = useRef(height);
  heightRef.current = height;

  const slideOut = useRef(() => {
    Animated.timing(translateY, {
      toValue: heightRef.current,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onClosedRef.current();
    });
  }).current;

  useEffect(() => {
    Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [translateY]);

  useEffect(() => {
    if (closing) slideOut();
  }, [closing, slideOut]);

  const panResponder = useRef(
    PanResponder.create({
      // Solo se activa al arrastrar (no al tocar), para no robarle el toque a los botones.
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 100 || g.vy > 0.8) {
          slideOut();
        } else {
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

  return (
    <Animated.View style={[styles.sheet, { height, transform: [{ translateY }] }]}>
      <View {...panResponder.panHandlers}>
        <View style={styles.handleArea}>
          <View style={styles.handle} />
        </View>
        {header}
      </View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },
  handleArea: { paddingVertical: 8 }, // zona más grande para agarrar y arrastrar
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D9DCE3',
  },
});
