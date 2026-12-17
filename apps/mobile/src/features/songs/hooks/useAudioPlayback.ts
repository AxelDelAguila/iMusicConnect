import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { Song } from '../types/song';

const LOAD_TIMEOUT_MS = 15000;

// Sin configurar la sesión de audio, iOS la deja en su modo por defecto y el interruptor de
// silencio del iPhone apaga los fragmentos. Se configura una vez, antes del primer play.
let audioModeReady: Promise<void> | null = null;
function ensureAudioMode(): Promise<void> {
  audioModeReady ??= setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'doNotMix',
  }).catch((error) => {
    audioModeReady = null;
    console.warn('No se ha podido configurar el modo de audio:', error);
  });
  return audioModeReady;
}

type ActivePlayer = {
  songId: string;
  player: ReturnType<typeof createAudioPlayer>;
  subscription?: { remove: () => void };
  timeout?: ReturnType<typeof setTimeout>;
};

export function useAudioPlayback() {
  const active = useRef<ActivePlayer | null>(null);

  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    const current = active.current;
    active.current = null;

    if (current) {
      if (current.timeout) {
        clearTimeout(current.timeout);
      }

      current.subscription?.remove();

      try {
        current.player.pause();
      } finally {
        current.player.remove();
      }
    }

    setActiveSongId(null);
    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  const fail = useCallback(() => {
    stop();
    setError('No se ha podido reproducir el audio. Inténtalo de nuevo.');
  }, [stop]);

  // Detener el audio al salir de la pantalla.
  useFocusEffect(
    useCallback(() => {
      return () => stop();
    }, [stop])
  );

  // No reproducir audio en segundo plano.
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state !== 'active') {
          stop();
        }
      }
    );

    return () => subscription.remove();
  }, [stop]);

  function togglePlayback(song: Song) {
    setError(null);

    try {
      const current = active.current;

      if (current?.songId === song.id) {
        if (current.player.playing) {
          current.player.pause();
          setIsPlaying(false);
        } else {
          current.player.play();
        }

        return;
      }

      // Solo puede haber un reproductor activo.
      stop();

      const player = createAudioPlayer(song.audio_url);

      const next: ActivePlayer = {
        songId: song.id,
        player,
      };

      active.current = next;
      setActiveSongId(song.id);
      setIsLoading(true);

      next.timeout = setTimeout(() => {
        if (active.current === next) {
          fail();
        }
      }, LOAD_TIMEOUT_MS);

      next.subscription = player.addListener(
        'playbackStatusUpdate',
        (status) => {
          if (active.current !== next) return;

          if (status.error) {
            fail();
            return;
          }

          if (status.didJustFinish) {
            stop();
            return;
          }

          if (status.playing && next.timeout) {
            clearTimeout(next.timeout);
            next.timeout = undefined;
          }

          setIsPlaying(status.playing);
          setIsLoading(
            !status.isLoaded || status.isBuffering
          );
        }
      );

      // Reproducir cuando la sesión de audio ya permite sonar en modo silencio
      void ensureAudioMode().then(() => {
        if (active.current === next) player.play();
      });
    } catch {
      fail();
    }
  }

  return {
    activeSongId,
    isPlaying,
    isLoading,
    error,
    togglePlayback,
    stop,
  };
}