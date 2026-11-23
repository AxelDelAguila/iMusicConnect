import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { UserAccess } from '@/features/auth/hooks/use-user-role';
import { colors } from '@/theme/colors';

import { CreateContentSheet } from './CreateContentSheet';

interface Props {
  access: UserAccess;
}

// Botón "+" central de la tab bar. Es una acción, no una pestaña: abre el selector sin navegar.
export function CreateContentButton({ access }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.slot}>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Crear publicación o evento"
      >
        <Text style={styles.plus}>+</Text>
      </Pressable>
      <CreateContentSheet visible={open} access={access} onClose={() => setOpen(false)} />
    </View>
  );
}

const SIZE = 40;

const styles = StyleSheet.create({
  // Ocupa el mismo hueco que las demás pestañas
  slot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: SIZE,
    height: SIZE,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  plus: {
    color: colors.white,
    fontSize: 26,
    lineHeight: 28,
    fontWeight: '600',
  },
});
