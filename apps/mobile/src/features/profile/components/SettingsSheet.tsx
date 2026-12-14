import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { signOut } from '@/features/auth/api/sign-in';

import { ProfileField } from './ProfileField';

interface Props {
  visible: boolean;
  onClose: () => void;
  email: string | undefined;
  // Sin permiso para editar (miembro de un artista que no es owner/admin) no se muestra
  onEdit?: () => void;
}

// Ajustes del perfil propio (engranaje de la cabecera): tu correo, editar perfil y cerrar sesión.
// Así «Cerrar sesión» no queda escondido al final de un perfil con mucho contenido.
export function SettingsSheet({ visible, onClose, email, onEdit }: Props) {
  return (
    <GradientSheet visible={visible} title="Ajustes" onClose={onClose}>
      {email ? <ProfileField label="Tu correo" value={email} muted /> : null}
      <View style={styles.actions}>
        {onEdit ? (
          <CtaButton
            label="Editar perfil"
            onPress={() => {
              onClose();
              onEdit();
            }}
          />
        ) : null}
        <CtaButton
          label="Mis solicitudes de contratación"
          variant="light"
          onPress={() => {
            onClose();
            router.push('/booking/sent');
          }}
        />
        <CtaButton
          label="Cerrar sesión"
          variant="danger"
          onPress={() => {
            onClose();
            void signOut();
          }}
        />
      </View>
    </GradientSheet>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 8 },
});
