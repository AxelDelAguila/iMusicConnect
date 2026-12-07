import * as ImagePicker from 'expo-image-picker';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CameraIcon, GalleryIcon } from '@/components/icons/FormIcons';
import { CloseIcon } from '@/components/icons/UiIcons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { MAX_MEDIA, mediaProblem, type MediaAsset } from '../schemas/create-post';

type Props = {
  value: MediaAsset[];
  onChange: (media: MediaAsset[]) => void;
  disabled?: boolean;
};

// «Agregar imágenes» del diseño: tarjetas «Desde cámara» y «Desde fotos» y, debajo, lo elegido.
// La cámara se ve desactivada: el permiso de cámara está apagado en app.json a propósito.
export function MediaPicker({ value, onChange, disabled }: Props) {
  const remaining = MAX_MEDIA - value.length;
  const canPick = !disabled && remaining > 0;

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

    // Se añaden todos, también los no válidos: se ven marcados en rojo y, al pulsar
    // «Publicar», el formulario muestra el motivo y no publica (PA Archivo no válido).
    const picked: MediaAsset[] = result.assets.map((a) => ({
      uri: a.uri,
      mimeType: a.mimeType ?? '',
      fileSize: a.fileSize,
    }));
    onChange([...value, ...picked].slice(0, MAX_MEDIA));
  };

  const remove = (uri: string) => onChange(value.filter((m) => m.uri !== uri));

  return (
    <View style={styles.container}>
      <View style={styles.options}>
        <View style={[styles.option, styles.optionDisabled]} accessibilityState={{ disabled: true }}>
          <CameraIcon />
          <Text style={[typography.body, styles.muted]}>Desde cámara</Text>
        </View>
        <Pressable
          style={[styles.option, !canPick && styles.optionDisabled]}
          onPress={() => void pick()}
          disabled={!canPick}
          accessibilityRole="button"
          accessibilityLabel={`Elegir desde fotos (${value.length} de ${MAX_MEDIA})`}
        >
          <GalleryIcon />
          <Text style={[typography.body, styles.muted]}>Desde fotos</Text>
        </Pressable>
      </View>

      {value.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {value.map((m) => (
            <View key={m.uri}>
              {mediaProblem(m) ? (
                // Archivo no válido: marcado en rojo hasta que se quite
                <View style={[styles.thumb, styles.video, styles.invalid]}>
                  <Text style={[typography.body, styles.invalidText]}>No válido</Text>
                </View>
              ) : m.mimeType.startsWith('image/') ? (
                <Image source={{ uri: m.uri }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.video]}>
                  <Text style={typography.body}>Vídeo</Text>
                </View>
              )}
              <Pressable
                style={styles.remove}
                onPress={() => remove(m.uri)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel="Quitar archivo"
                hitSlop={8}
              >
                <CloseIcon size={14} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  options: { flexDirection: 'row', gap: 8 },
  // «opcion foto»: tarjeta translúcida de 129 px de alto
  option: {
    flex: 1,
    height: 129,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  optionDisabled: { opacity: 0.5 },
  muted: { color: 'rgba(12, 12, 13, 0.6)' },
  thumbs: { gap: 8 },
  thumb: { width: 80, height: 80, borderRadius: 12, backgroundColor: colors.card },
  video: { alignItems: 'center', justifyContent: 'center' },
  invalid: { borderWidth: 2, borderColor: '#c00' },
  invalidText: { color: '#c00', textAlign: 'center' },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.navGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
