import { useEffect, useState } from 'react';
import { Marker } from 'react-native-maps';

import { TicketPin } from '@/components/icons/UiIcons';

import type { MapPoint } from '../types';

interface Props {
  point: MapPoint;
  /** Se llama al tocar un pin (abre la ficha del concierto). */
  onSelect?: (point: MapPoint) => void;
}

// Pin de concierto del diseño: la punta de la gota marca el sitio exacto.
export function MapPin({ point, onSelect }: Props) {
  // Android necesita renderizar la vista una vez; después se congela por rendimiento.
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setTracksViewChanges(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      coordinate={{ latitude: point.latitude, longitude: point.longitude }}
      anchor={{ x: 0.5, y: 1 }}
      // Sin globo de título: tocar un pin abre su ficha.
      onPress={() => onSelect?.(point)}
      tracksViewChanges={tracksViewChanges}
    >
      <TicketPin />
    </Marker>
  );
}
