import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeAvatar, uploadAvatar } from '../api/upload-avatar';
import { updateProfile } from '../api/update-profile';
import type { AvatarAsset, EditProfileValues, ProfileKind } from '../schemas/edit-profile';

type Input = {
  values: EditProfileValues;
  // Foto nueva elegida (null = no se cambia)
  newAvatar: AvatarAsset | null;
  previousAvatarUrl: string | null;
};

// Guarda el perfil: sube la foto nueva → actualiza la fila → borra la foto anterior.
// Si falla la actualización, se borra la foto recién subida para no dejar huérfanos.
export function useUpdateProfile(kind: ProfileKind, id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ values, newAvatar, previousAvatarUrl }: Input) => {
      const avatarUrl = newAvatar ? await uploadAvatar(kind, id, newAvatar) : undefined;

      try {
        await updateProfile(kind, id, { ...values, avatarUrl });
      } catch (error) {
        if (avatarUrl) await removeAvatar(avatarUrl).catch(() => undefined);
        throw error;
      }

      if (avatarUrl) await removeAvatar(previousAvatarUrl).catch(() => undefined);
    },
    onSuccess: () => {
      // Perfil propio, perfil editable y todo lo que pinta nombre/foto de artistas
      void queryClient.invalidateQueries({ queryKey: ['users'] });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void queryClient.invalidateQueries({ queryKey: ['artists'] });
      void queryClient.invalidateQueries({ queryKey: ['posts'] });
      void queryClient.invalidateQueries({ queryKey: ['follows'] });
    },
  });
}
