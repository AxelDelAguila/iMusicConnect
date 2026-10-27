import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { isAllowedMime, MAX_MEDIA, MAX_MEDIA_BYTES, type MediaAsset } from '../schemas/create-post';

type Props = {
  value: MediaAsset[];
  onChange: (media: MediaAsset[]) => void;
  disabled?: boolean;
};

export function MediaPicker({ value, onChange, disabled }: Props) {
  const remaining = MAX_MEDIA - value.length;

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.8,
      // iOS: convierte HEIC a JPEG
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
    });
    if (result.canceled) return;

    const accepted: MediaAsset[] = [];
    let rejected = 0;

    for (const a of result.assets) {
      if (isAllowedMime(a.mimeType) && (a.fileSize ?? 0) <= MAX_MEDIA_BYTES) {
        accepted.push({ uri: a.uri, mimeType: a.mimeType, fileSize: a.fileSize });
      } else {
        rejected++;
      }
    }

    if (rejected > 0) {
      Alert.alert('Archivos no válidos', `${rejected} archivo(s) descartados: formato no soportado o mayor de 50 MB.`);
    }
    onChange([...value, ...accepted].slice(0, MAX_MEDIA));
  };

  const remove = (uri: string) => onChange(value.filter((m) => m.uri !== uri));

  return (
    <View style={styles.container}>
      <ScrollView horizontal contentContainerStyle={styles.row}>
        {value.map((m) => (
          <Pressable key={m.uri} onPress={() => remove(m.uri)} disabled={disabled} accessibilityLabel="Quitar archivo">
            {m.mimeType.startsWith('image/') ? (
              <Image source={{ uri: m.uri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.video]}>
                <Text style={styles.videoText}>Vídeo</Text>
              </View>
            )}
            <Text style={styles.remove}>✕</Text>
          </Pressable>
        ))}
      </ScrollView>

      {remaining > 0 && (
        <Pressable onPress={pick} disabled={disabled} style={styles.add}>
          <Text>+ Añadir foto o vídeo ({value.length}/{MAX_MEDIA})</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: { gap: 8 },
  thumb: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#eee' },
  video: { alignItems: 'center', justifyContent: 'center' },
  videoText: { color: '#555' },
  remove: { position: 'absolute', top: 2, right: 6, color: '#fff', fontWeight: '700', textShadowColor: '#000', textShadowRadius: 2 },
  add: { padding: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: '#999', borderRadius: 8, alignItems: 'center' },
});
