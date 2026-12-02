import * as ImagePicker from 'expo-image-picker';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { PencilIcon } from '@/components/icons/UiIcons';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/typography';

import { AVATAR_MAX_BYTES, isAvatarMime, type AvatarAsset } from '../schemas/edit-profile';

interface Props {
  // Foto que se ve: la elegida (local) o la guardada
  uri: string | null;
  name: string;
  disabled?: boolean;
  onPick: (asset: AvatarAsset) => void;
  onInvalid: (message: string) => void;
}

const SIZE = 140;

// Foto redonda del perfil; al tocarla se elige otra de la galería con recorte cuadrado.
export function AvatarPicker({ uri, name, disabled = false, onPick, onInvalid }: Props) {
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      // iOS: convierte HEIC a JPEG
      preferredAssetRepresentationMode:
        ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    if (!asset) return;
    if (!isAvatarMime(asset.mimeType)) {
      onInvalid('La foto tiene que ser JPG, PNG o WEBP.');
      return;
    }
    if ((asset.fileSize ?? 0) > AVATAR_MAX_BYTES) {
      onInvalid('La foto no puede pesar más de 5 MB.');
      return;
    }
    onPick({ uri: asset.uri, mimeType: asset.mimeType, fileSize: asset.fileSize });
  };

  return (
    <Pressable
      style={[styles.wrapper, disabled && styles.disabled]}
      onPress={() => void pick()}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="Cambiar foto de perfil"
    >
      {uri ? (
        <Image source={{ uri }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={styles.initials}>{getInitials(name || '?')}</Text>
        </View>
      )}
      <View style={styles.badge}>
        <PencilIcon size={18} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignSelf: 'center' },
  disabled: { opacity: 0.6 },
  avatar: { width: SIZE, height: SIZE, borderRadius: SIZE / 2 },
  placeholder: { backgroundColor: colors.brand02, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.semiBold, fontSize: 48, color: colors.white },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.ink,
  },
});
