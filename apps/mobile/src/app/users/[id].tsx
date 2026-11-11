
import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Image,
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

  const {
    isFollowing,
    isLoading,
    error,
    isOwnProfile,
    follow,
    unfollow,
  } = useFollowUser(userId);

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
      setLoading(false);
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [userId]);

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
              if (result === 'error') {
                Alert.alert('Error', 'No se ha podido dejar de seguir.');
              }
            },
          },
        ]
      );
    } else {
      const result = await follow();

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
      {profile.avatar_url && (
        <Image
          source={{ uri: profile.avatar_url }}
          style={styles.avatar}
        />
      )}

      <Text style={styles.name}>
        {profile.display_name || profile.username || 'Usuario'}
      </Text>

      {profile.username && (
        <Text style={styles.muted}>@{profile.username}</Text>
      )}

      {profile.bio && (
        <Text style={styles.bio}>{profile.bio}</Text>
      )}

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

      {error && <Text style={styles.error}>{error}</Text>}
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
});
