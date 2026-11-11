import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Toast } from './Toast';

// Mensaje breve que cualquier pantalla puede mostrar y que sigue visible al cambiar de pantalla
// (p. ej. "Has iniciado sesión como …" justo después de cerrar el login)
interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const hide = useCallback(() => setMessage(null), []);

  return (
    <ToastContext.Provider value={{ showToast: setMessage }}>
      {children}
      {/* pointerEvents "box-none": la capa no bloquea los toques a la pantalla de debajo */}
      <View style={styles.container} pointerEvents="box-none">
        <Toast visible={message !== null} message={message ?? ''} onHide={hide} />
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast debe usarse dentro de <ToastProvider>');
  }
  return context;
}

const styles = StyleSheet.create({
  // Flota sobre todas las pantallas, por encima de la barra de pestañas
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
  },
});