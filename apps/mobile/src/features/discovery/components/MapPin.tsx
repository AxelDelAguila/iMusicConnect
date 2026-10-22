import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

import type { MapPoint } from '../types';

const PIN_COLORS = {
  artist: '#7B5EA7',
  event: '#2F2F3A',
} as const;

interface Props {
  point: MapPoint;
}

export function MapPin({ point }: Props) {
  // Android necesita renderizar la vista una vez; después se congela por rendimiento.
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setTracksViewChanges(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      coordinate={{ latitude: point.latitude, longitude: point.longitude }}
      title={point.name}
      description={point.subtitle}
      tracksViewChanges={tracksViewChanges}
    >
      <View style={[styles.pin, { backgroundColor: PIN_COLORS[point.kind] }]}>
        <Text style={styles.note}>♪</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
