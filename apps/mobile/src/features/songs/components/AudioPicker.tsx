import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { MusicNoteIcon } from '@/components/icons/FormIcons';
import { BackIcon, CloseIcon } from '@/components/icons/UiIcons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import type { SongAudioAsset } from '../types/song';
import { pickSongAudio } from '../utils/pick-song-audio';

type Props = {
  value: SongAudioAsset | null;
  onChange: (audio: SongAudioAsset | null) => void;
  onLoadingChange: (loading: boolean) => void;
  disabled?: boolean;
};

export function AudioPicker({
  value,
  onChange,
  onLoadingChange,
  disabled = false,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const picking = useRef(false);

  const inactive = disabled || loading;

  async function pick() {
    if (disabled || picking.current) return;

    picking.current = true;
    setLoading(true);
    onLoadingChange(true);
    setError(null);

    try {
      const audio = await pickSongAudio();

      if (audio) {
        onChange(audio);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se ha podido seleccionar el audio.'
      );
    } finally {
      picking.current = false;
      setLoading(false);
      onLoadingChange(false);
    }
  }

  function remove() {
    onChange(null);
    setError(null);
  }

  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.row, inactive && styles.disabled]}
        onPress={() => void pick()}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive, busy: loading }}
      >
        <MusicNoteIcon />

        <Text style={[typography.bodyLarge, styles.flex]}>
          {value ? 'Cambiar audio' : 'Agregar audio'}
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.ink} />
        ) : (
          <View style={styles.chevron}>
            <BackIcon />
          </View>
        )}
      </Pressable>

      <Text style={[typography.body, styles.muted]}>
        MP3, M4A o WAV · Máx. 30 s y 10 MB
      </Text>

      {value ? (
        <View style={styles.attachment}>
          <MusicNoteIcon />

          <View style={styles.details}>
            <Text
              style={typography.bodyLarge}
              numberOfLines={1}
            >
              {value.name}
            </Text>

            <Text style={[typography.body, styles.muted]}>
              {value.durationSeconds.toFixed(1)} s
              {' · '}
              {(value.fileSize / (1024 * 1024)).toFixed(2)} MB
            </Text>
          </View>

          <Pressable
            style={styles.remove}
            onPress={remove}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityLabel="Quitar audio"
            hitSlop={8}
          >
            <CloseIcon size={14} />
          </Pressable>
        </View>
      ) : null}

      {error ? (
        <Text style={[typography.body, styles.error]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flex: { flex: 1 },
  disabled: { opacity: 0.5 },
  chevron: { transform: [{ scaleX: -1 }] },
  muted: { color: 'rgba(12, 12, 13, 0.6)' },
  attachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  details: {
    flex: 1,
    gap: 4,
  },
  remove: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.navGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { color: colors.danger },
});