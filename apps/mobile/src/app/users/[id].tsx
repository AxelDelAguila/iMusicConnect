
import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useFollowUser } from '@/features/follows/hooks/useFollowUser';
import { FollowButton } from '@/features/follows/components/FollowButton';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme/colors';

type UserProfile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
};

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = id ?? '';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [followerCount, setFollowerCount] = useState<number | null>(null);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const {
    isFollowing,
    isLoading,
    error,
    isOwnProfile,
    follow,
    unfollow,
  } = useFollowUser(userId);


  type UserReview = {
    id: string;
    rating: number;
    comment: string | null;
    created_at: string;
    artist_profile_id: string | null;
    album_id: string | null;
    track_id: string | null;
    event_id: string | null;
    artist: { name: string } | null;
    event: { title: string } | null;
    album: { title: string } | null;
    track: { title: string } | null;
  };


  useEffect(() => {
    let active = true;
    setLoading(true);
    setProfile(null);

    if (!userId) {
      setLoading(false);
      return;
    }

    async function loadProfile() {
      const { data, error } = await supabase
        .from('users')
        .select('id, username, display_name, avatar_url, bio')
        .eq('id', userId)
        .is('deleted_at', null)
        .maybeSingle();

      if (!active) return;

      if (!error) setProfile(data);
      const { data: count, error: countError } = await supabase.rpc(
        'get_user_follower_count',
        { target_user_id: userId }
      );

      if (!active) return;

      setFollowerCount(countError ? null : count);
      setLoading(false);
    }
    async function loadReviews() {
      setReviewsLoading(true);


      const { data, error: reviewsError } = await supabase
        .from('reviews')
        .select(`
    id,
    rating,
    comment,
    created_at,
    artist_profile_id,
    album_id,
    track_id,
    event_id,
    artist:artist_profiles(name),
    event:events(title),
    album:albums(title),
    track:tracks(title)
  `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!active) return;

      if (reviewsError) {
        console.error('Error cargando reseñas:', reviewsError);
        setReviews([]);
      } else {

        setReviews(
          (data ?? []).map((review) => ({
            ...review,
            artist: Array.isArray(review.artist)
              ? review.artist[0] ?? null
              : review.artist ?? null,
            event: Array.isArray(review.event)
              ? review.event[0] ?? null
              : review.event ?? null,
            album: Array.isArray(review.album)
              ? review.album[0] ?? null
              : review.album ?? null,
            track: Array.isArray(review.track)
              ? review.track[0] ?? null
              : review.track ?? null,
          }))
        );

      }

      setReviewsLoading(false);
    }
    void loadReviews();
    void loadProfile();

    return () => {
      active = false;
    };
  }, [userId]);
  async function refreshFollowerCount() {
    const { data, error } = await supabase.rpc(
      'get_user_follower_count',
      { target_user_id: userId }
    );

    if (!error) {
      setFollowerCount(data);
    }
  }
  async function handleFollow() {
    if (isLoading) return;

    if (isFollowing) {
      Alert.alert(
        'Dejar de seguir',
        '¿Quieres dejar de seguir a este usuario?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Dejar de seguir',
            onPress: async () => {
              const result = await unfollow();
              if (result === 'ok') {
                await refreshFollowerCount();
              }
              if (result === 'error') {
                Alert.alert('Error', 'No se ha podido dejar de seguir.');
              }
            },
          },
        ]
      );
    } else {
      const result = await follow();
      if (result === 'ok') {
        await refreshFollowerCount();
      }

      if (result === 'needs-login') {
        Alert.alert(
          'Iniciar sesión',
          'Debes iniciar sesión para seguir a otros usuarios.',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Iniciar sesión',
              onPress: () => router.push('/login'),
            },
          ]
        );
      } else if (result === 'error') {
        Alert.alert('Error', 'No se ha podido seguir al usuario.');
      }
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.muted}>
          No se ha encontrado el perfil.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          {profile.avatar_url ? (
            <Image
              source={{ uri: profile.avatar_url }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {(profile.display_name || profile.username || 'U')
                  .charAt(0)
                  .toUpperCase()}
              </Text>
            </View>
          )}

          <View style={styles.headerInfo}>
            <Text style={styles.name}>
              {profile.display_name || profile.username || 'Usuario'}
            </Text>

            {profile.username && (
              <Text style={styles.muted}>@{profile.username}</Text>
            )}
          </View>
        </View>

        <View style={styles.bioSection}>
          <Text style={styles.sectionTitle}>Sobre mí</Text>
          <Text style={styles.bio}>
            {profile.bio || 'Este usuario todavía no ha añadido una biografía.'}
          </Text>
        </View>
        <View style={styles.reviewsSection}>
          <Text style={styles.sectionTitle}>Reseñas</Text>

          {reviewsLoading ? (
            <ActivityIndicator />
          ) : reviews.length === 0 ? (
            <Text style={styles.muted}>
              Este usuario todavía no ha publicado reseñas.
            </Text>
          ) : (

            reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <Text style={styles.reviewTarget}>
                  {review.event_id
                    ? `Evento: ${review.event?.title ?? 'Evento desconocido'}`
                    : review.album_id
                      ? `Álbum: ${review.album?.title ?? 'Álbum desconocido'}`
                      : review.track_id
                        ? `Canción: ${review.track?.title ?? 'Canción desconocida'}`
                        : review.artist_profile_id
                          ? `Artista: ${review.artist?.name ?? 'Artista desconocido'}`
                          : 'Reseña'}
                </Text>

                <Text style={styles.reviewRating}>

                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </Text>

                {review.comment && (
                  <Text style={styles.bio}>{review.comment}</Text>
                )}

                <Text style={styles.muted}>
                  {new Date(review.created_at).toLocaleDateString('es-ES')}
                </Text>
              </View>
            ))
          )}
        </View>

        {!isOwnProfile && (
          <View style={styles.follow}>
            {isLoading ? (
              <ActivityIndicator />
            ) : (
              <FollowButton
                isFollowing={isFollowing}
                onPress={() => void handleFollow()}
              />
            )}
          </View>
        )}
        <Text style={styles.muted}>
          Seguidores: {followerCount ?? '—'}
        </Text>
        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    backgroundColor: colors.background,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  muted: {
    color: colors.textMuted,
  },
  bio: {
    color: colors.text,
    marginTop: 8,
  },
  follow: {
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  error: {
    color: '#D32F2F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 32,
  },
  bioSection: {
    marginTop: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  reviewsSection: {
    marginTop: 20,
    gap: 12,
  },
  reviewCard: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    gap: 8,
  },
  reviewRating: {
    fontSize: 20,
    color: colors.accent,
  },
  reviewTarget: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
});
