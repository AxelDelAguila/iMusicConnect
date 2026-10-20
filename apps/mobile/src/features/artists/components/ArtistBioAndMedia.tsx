import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

interface ArtistBioAndMediaProps {
  bio: string | null;
}

// Biografía del artista. Las muestras de audio/vídeo se añadirán más adelante.
export function ArtistBioAndMedia({ bio }: ArtistBioAndMediaProps) {
  // La biografía es opcional: si el artista no la ha escrito, no se muestra nada
  if (!bio) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.bio}>{bio}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  bio: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
  },
});