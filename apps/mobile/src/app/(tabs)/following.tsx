import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { PillButton } from '@/components/ui/PillButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useFollowedArtists } from '@/features/follows/api/get-followed-artists';
import { FollowedArtistsStrip } from '@/features/follows/components/FollowedArtistsStrip';
import { useFollows } from '@/features/follows/FollowsContext';
import { useFeedPosts } from '@/features/posts/api/get-feed-posts';
import { PostCard } from '@/features/posts/components/PostCard';
import { authorSubtitle } from '@/features/posts/format';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type Tab = 'forYou' | 'following';

// «SIGUIENDO» del diseño, titulada «Conocer»: feed de publicaciones.
// - «Para ti»: últimas publicaciones de todos los artistas y salas.
// - «Siguiendo»: arriba los artistas que sigues (PA Ver las artistas seguidas) y debajo sus publicaciones.
export default function DiscoverScreen() {
  const [tab, setTab] = useState<Tab>('forYou');
  const tabBarSpace = useTabBarSpace();
  const { followedIds, isLoading: followsLoading } = useFollows();
  const followed = useFollowedArtists(followedIds);
  const feed = useFeedPosts(tab === 'forYou' ? null : followedIds);

  const followingTab = tab === 'following';
  const noFollows = followingTab && !followsLoading && followedIds.length === 0;
  const loading = followingTab ? followsLoading || (feed.isLoading && followedIds.length > 0) : feed.isLoading;

  function renderEmpty() {
    if (loading) return <ActivityIndicator style={styles.message} color={colors.ink} />;
    if (feed.isError) {
      return (
        <Pressable style={styles.message} onPress={() => void feed.refetch()} accessibilityRole="button">
          <Text style={[typography.bodyLarge, styles.center]}>
            No se han podido cargar las publicaciones. Toca para reintentar.
          </Text>
        </Pressable>
      );
    }
    // PA Sin artistas seguidas (también si no hay sesión iniciada)
    if (noFollows) {
      return (
        <View style={styles.message}>
          <Text style={typography.heading3}>Aún no sigues a ninguna artista</Text>
          <Text style={[typography.bodyLarge, styles.center]}>
            Sigue a tus artistas favoritas para ver sus publicaciones y enterarte de sus próximos conciertos.
          </Text>
          <PillButton label="Ver «Cerca de mí»" selected onPress={() => router.navigate('/')} />
        </View>
      );
    }
    return (
      <Text style={[typography.bodyLarge, styles.message, styles.center]}>
        {followingTab ? 'Los artistas que sigues aún no han publicado nada.' : 'Todavía no hay publicaciones.'}
      </Text>
    );
  }

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <FlatList
          data={loading || feed.isError || noFollows ? [] : (feed.data ?? [])}
          keyExtractor={(post) => post.id}
          contentContainerStyle={[styles.list, { paddingBottom: tabBarSpace }]}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={typography.display}>Conocer</Text>
              <SegmentedControl
                options={[
                  { key: 'forYou', label: 'Para ti' },
                  { key: 'following', label: 'Siguiendo' },
                ]}
                value={tab}
                onChange={setTab}
              />
              {followingTab && followed.data?.length ? <FollowedArtistsStrip artists={followed.data} /> : null}
            </View>
          }
          ListEmptyComponent={renderEmpty()}
          renderItem={({ item }) => (
            <PostCard
              framed
              post={item}
              artistName={item.artist_profiles?.name ?? item.venues?.name ?? 'Artista'}
              artistAvatarUrl={item.artist_profiles?.avatar_url ?? item.venues?.avatar_url ?? null}
              authorSubtitle={
                item.artist_profile_id ? authorSubtitle('artist') : authorSubtitle('venue', item.venues?.city)
              }
              // Solo los artistas tienen perfil público: en una sala, tocar el nombre no hace nada
              onPressAuthor={
                item.artist_profile_id
                  ? () => router.push({ pathname: '/artists/[id]', params: { id: item.artist_profile_id! } })
                  : undefined
              }
            />
          )}
        />
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // Las tarjetas ya separan cada publicación: basta un hueco entre ellas
  list: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  header: { gap: 24, marginBottom: 8 },
  message: { marginTop: 32, alignItems: 'center', gap: 16, paddingHorizontal: 16 },
  center: { textAlign: 'center' },
});
