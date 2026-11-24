import { router } from 'expo-router';

import { useSession } from '@/features/auth/api/use-session';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreateEventForm } from '@/features/events/components/create-event-form';

export default function NewEventScreen() {
  const { session } = useSession();
  if (!session) return null; // el guard de _layout ya redirige a login

  return (
    <RequireAccess allow={(a) => a.canCreateEvent}>
      <CreateEventForm userId={session.user.id} onSuccess={() => router.back()} />
    </RequireAccess>
  );
}
