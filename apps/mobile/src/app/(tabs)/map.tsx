import { MapScreen } from '@/features/discovery/components/MapScreen';

// El mapa gestiona su propio SafeAreaView y cabecera; la ruta solo lo compone.
export default function MapRoute() {
  return <MapScreen />;
}
