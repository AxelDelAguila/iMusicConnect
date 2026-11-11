import { StyleSheet, Text, View } from 'react-native';

// Provisional: el registro ("Crear cuenta") se construye en su propio PA.
// De momento existe para que funcione el enlace del login (PA No existe ninguna cuenta).
export default function RegisterScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Próximamente podrás crear tu cuenta aquí.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 14, color: '#555', textAlign: 'center' },
});