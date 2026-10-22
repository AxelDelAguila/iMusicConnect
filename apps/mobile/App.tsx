import { StatusBar } from 'expo-status-bar';

import { MapScreen } from './src/features/discovery/components/MapScreen';

export default function App() {
  return (
    <>
      <MapScreen />
      <StatusBar style="dark" />
    </>
  );
}
