import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';

import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { canCreateContent } from '@/features/auth/roles';
import { CreateContentButton } from '@/features/create-content/components/CreateContentButton';
import { colors } from '../../theme/colors';

// Icono sencillo con un símbolo de texto (aún no hay librería de iconos)
function TabIcon({ symbol, color }: { symbol: string; color: ColorValue }) {
  return <Text style={{ fontSize: 18, color }}>{symbol}</Text>;
}

// Barra de pestañas inferior: cada archivo de esta carpeta es una pestaña
export default function TabsLayout() {
  const access = useUserRole();
  const showCreate = canCreateContent(access);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color }) => <TabIcon symbol="⌕" color={color} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color }) => <TabIcon symbol="⌖" color={color} />,
        }}
      />
      {/* Acción central "+" (solo ARTISTA y SALA). Oculta (USUARIO), la pestaña no ocupa
          sitio y las otras cuatro se reparten el ancho sin huecos. */}
      <Tabs.Screen
        name="create"
        options={{
          title: 'Crear',
          hidden: !showCreate,
          tabBarButton: () => <CreateContentButton access={access} />,
        }}
      />
      <Tabs.Screen
        name="following"
        options={{
          title: 'Siguiendo',
          tabBarIcon: ({ color }) => <TabIcon symbol="♡" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <TabIcon symbol="☺" color={color} />,
        }}
      />
    </Tabs>
  );
}