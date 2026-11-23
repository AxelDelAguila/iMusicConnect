import { Link, type Href } from 'expo-router';
import { ActivityIndicator, Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { signOut } from '@/features/auth/api/sign-in';
import { useSession } from '@/features/auth/api/use-session';
import { useMyArtists } from '@/features/artists/api/get-my-artists';
import { colors } from '@/theme/colors';

// Provisional: gestión de los artistas del usuario (publicar, crear evento) y cierre de sesión.
export default function ProfileScreen() {
  const { session } = useSession();
  const artists = useMyArtists(session?.user.id);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Perfil</Text>

      {!session ? (
        <View style={styles.guest}>
          <Text style={styles.muted}>Inicia sesión para publicar y crear eventos con tus artistas o salas.</Text>
          <Link href="/login" asChild>
            <Button title="Iniciar sesión" color={colors.accent} />
          </Link>
        </View>
      ) : (
        <>
          <Text style={styles.subtitle}>Mis artistas</Text>

          {artists.isLoading ? (
            <ActivityIndicator style={{ marginTop: 16 }} />
          ) : (
            <FlatList
              data={artists.data}
              keyExtractor={(a) => a.id}
              ListEmptyComponent={<Text style={styles.muted}>No eres miembro de ningún artista.</Text>}
              renderItem={({ item }) => (
                <View style={styles.row}>
                  <Text style={styles.name}>{item.name} ({item.role})</Text>
                  <View style={styles.actions}>
                    <Link href={`/artist/${item.id}/new-post` as Href}>
                      <Text style={styles.link}>Nueva publicación</Text>
                    </Link>
                    {(item.role === 'owner' || item.role === 'admin') && (
                      <Link href={`/artist/${item.id}/edit` as Href}>
                        <Text style={styles.link}>Editar géneros</Text>
                      </Link>
                    )}
                  </View>
                </View>
              )}
            />
          )}

          <Link href="/events/new" asChild>
            <Button title="Crear evento" color={colors.accent} />
          </Link>
          <Button title="Cerrar sesión" onPress={signOut} color={colors.textMuted} />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12, backgroundColor: colors.background },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderColor: colors.border },
  actions: { flexDirection: 'row', gap: 12 },
  name: { fontWeight: '600', color: colors.text },
  link: { color: colors.accent },
  muted: { color: colors.textMuted },
  guest: { gap: 12, marginTop: 8 },
});
