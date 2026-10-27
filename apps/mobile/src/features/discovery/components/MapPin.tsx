import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { PIN_COLORS } from '../constants';
import type { MapPoint, MapPointKind } from '../types';

// Cada tipo tiene color, forma e icono propios para distinguirlos de un vistazo:
// artistas = círculo azul con nota blanca; eventos = cuadrado morado con entrada.
const PIN_STYLES: Record<MapPointKind, { color: string; icon: string; shape: object }> = {
  artist: { color: PIN_COLORS.artist, icon: '♪', shape: { borderRadius: 17 } },
  event: { color: PIN_COLORS.event, icon: '🎫', shape: { borderRadius: 8 } },
};

interface Props {
  point: MapPoint;
  /** Se llama al tocar un pin (abre la ficha del artista o del evento). */
  onSelect?: (point: MapPoint) => void;
}

export function MapPin({ point, onSelect }: Props) {
  // Android necesita renderizar la vista una vez; después se congela por rendimiento.
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setTracksViewChanges(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const { color, icon, shape } = PIN_STYLES[point.kind];

  return (
    <Marker
      coordinate={{ latitude: point.latitude, longitude: point.longitude }}
      // Sin globo de título: tocar un pin abre su ficha.
      onPress={() => onSelect?.(point)}
      tracksViewChanges={tracksViewChanges}
    >
      <View style={[styles.pin, shape, { backgroundColor: color }]}>
        <Text style={point.kind === 'artist' ? styles.note : styles.emoji}>{icon}</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 34,
    height: 34,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { color: PIN_COLORS.artistIcon, fontSize: 18, fontWeight: '700' },
  emoji: { fontSize: 15 },
});
