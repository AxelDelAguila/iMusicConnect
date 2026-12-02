import { View } from 'react-native';

import { PillButton } from '@/components/ui/PillButton';

import type { Organizer } from '../types/event';
import { formStyles } from './form-ui';

type Props = {
  organizers: Organizer[];
  value: Organizer | null;
  onChange: (organizer: Organizer) => void;
  disabled?: boolean;
};

// Contenido de «¿Quién organiza?»: artistas y salas que gestiona, el elegido en blanco
export function OrganizerPicker({ organizers, value, onChange, disabled }: Props) {
  return (
    <View style={formStyles.chips}>
      {organizers.map((o) => (
        <PillButton
          key={`${o.type}-${o.id}`}
          label={`${o.name} · ${o.type === 'artist' ? 'Artista' : 'Sala'}`}
          selected={value?.type === o.type && value.id === o.id}
          onPress={() => !disabled && onChange(o)}
        />
      ))}
    </View>
  );
}
