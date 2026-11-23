import { Tabs } from 'expo-router';

import { HeartIcon, HomeIcon, MapIcon, UserIcon } from '@/components/icons/NavIcons';
import { FloatingTabBar } from '@/components/navigation/FloatingTabBar';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { canCreateContent } from '@/features/auth/roles';
import { CreateContentButton } from '@/features/create-content/components/CreateContentButton';

// Barra de pestañas inferior (flotante, diseño final): cada archivo de esta carpeta es una pestaña
export default function TabsLayout() {
  const access = useUserRole();
  const showCreate = canCreateContent(access);

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Cerca de mí',
          tabBarIcon: ({ color }) => <HomeIcon color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color }) => <MapIcon color={String(color)} />,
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
          title: 'Conocer',
          tabBarIcon: ({ color }) => <HeartIcon color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <UserIcon color={String(color)} />,
        }}
      />
    </Tabs>
  );
}