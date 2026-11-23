import { BlurView } from 'expo-blur';
import type { BottomTabBarButtonProps, BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

// Medidas del diseño («barra navegación»): cápsula de 56 px, 16 px a los lados
export const TAB_BAR_HEIGHT = 56;
const SIDE_MARGIN = 16;
const MIN_BOTTOM = 16;

// Distancia del borde inferior: por encima de la barra de inicio del iPhone
function bottomOffset(insetBottom: number): number {
  return Math.max(insetBottom, MIN_BOTTOM);
}

// Espacio que el contenido de una pestaña debe dejar abajo para que la barra flotante no lo tape
export function useTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  return TAB_BAR_HEIGHT + bottomOffset(insets.bottom) + 16;
}

const buttonProps: BottomTabBarButtonProps = { children: null };

// Barra de navegación flotante del diseño: cápsula translúcida con iconos sin texto.
// La pestaña activa lleva fondo blanco. Las pestañas con tabBarButton propio (el «+») lo pintan ellas.
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset(insets.bottom) }]} pointerEvents="box-none">
      <View style={styles.bar}>
        <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          if (options.hidden) return null;
          if (options.tabBarButton) {
            return <View key={route.key} style={styles.item}>{options.tabBarButton(buttonProps)}</View>;
          }

          const focused = index === state.index;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              style={[styles.item, focused && styles.itemActive]}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title ?? route.name}
            >
              {options.tabBarIcon?.({ focused, color: colors.ink, size: 24 })}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SIDE_MARGIN,
    right: SIDE_MARGIN,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: TAB_BAR_HEIGHT,
    borderRadius: 100,
    overflow: 'hidden',
    backgroundColor: colors.navGlass,
    // Sombra del diseño: 0 4 4 rgba(0,0,0,0.1)
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  item: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemActive: {
    backgroundColor: colors.card,
  },
});
