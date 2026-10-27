import { Link, type Href } from 'expo-router';
import { ActivityIndicator, Button, FlatList, StyleSheet, Text, View } from 'react-native';

import { signOut } from '@/features/auth/api/sign-in';
import { useSession } from '@/features/auth/api/use-session';
import { useMyArtists } from '@/features/artists/api/get-my-artists';

// Pantalla provisional: lista los artistas del usuario con acceso a "Nueva publicación".
export default function HomeScreen() {
  const { session } = useSession();
  const artists = useMyArtists(session?.user.id);

  if (artists.isLoading) return <ActivityIndicator style={{ marginTop: 32 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={artists.data}
        keyExtractor={(a) => a.id}
        ListEmptyComponent={<Text>No eres miembro de ningún artista.</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.name} ({item.role})</Text>
            {/* Ruta de F1 (feature/artistaCreaPublicacion): no existe en esta rama hasta el merge */}
            <Link href={`/artist/${item.id}/new-post` as Href}>
              <Text style={styles.link}>Nueva publicación</Text>
            </Link>
          </View>
        )}
      />
      <Link href="/map" asChild>
        <Button title="Mapa" />
      </Link>
      <Link href="/events/new" asChild>
        <Button title="Crear evento" />
      </Link>
      <Button title="Cerrar sesión" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee' },
  name: { fontWeight: '600' },
  link: { color: '#0a7' },
});
