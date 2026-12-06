import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { PillButton } from '@/components/ui/PillButton';
import { typography } from '@/theme/typography';

import { useSearchVenues, type VenueOption } from '../api/search-venues';
import { formStyles, PLACEHOLDER, SelectedPill } from './form-ui';
import { SearchList } from './search-list';

type Selected = { id: string; name: string } | null;

type Props = {
  // Si organiza una sala, el lugar es fijo
  fixedVenueName?: string;
  selected: Selected;
  onSelect: (venue: Selected) => void;
  venueName: string;
  address: string;
  onChangeVenueName: (v: string) => void;
  onChangeAddress: (v: string) => void;
  disabled?: boolean;
};

type Mode = 'registered' | 'manual';

const MODES: { value: Mode; label: string }[] = [
  { value: 'registered', label: 'Sala registrada' },
  { value: 'manual', label: 'Otra dirección' },
];

// Contenido de la sección «Lugar»: sala registrada (buscador) o nombre + dirección a mano
export function VenueField({
  fixedVenueName, selected, onSelect, venueName, address,
  onChangeVenueName, onChangeAddress, disabled,
}: Props) {
  const [mode, setMode] = useState<Mode>('registered');

  if (fixedVenueName) return <SelectedPill label={fixedVenueName} />;

  const switchMode = (next: Mode) => {
    if (disabled || next === mode) return;
    setMode(next);
    // Al cambiar de modo se limpia el otro para no enviar datos mezclados
    if (next === 'manual') onSelect(null);
    else {
      onChangeVenueName('');
      onChangeAddress('');
    }
  };

  return (
    <View style={formStyles.section}>
      <View style={formStyles.chips}>
        {MODES.map((m) => (
          <PillButton key={m.value} label={m.label} selected={mode === m.value} onPress={() => switchMode(m.value)} />
        ))}
      </View>

      {mode === 'registered' &&
        (selected ? (
          <SelectedPill label={selected.name} onRemove={() => onSelect(null)} disabled={disabled} />
        ) : (
          <SearchList<VenueOption>
            placeholder="Buscar sala"
            useSearch={useSearchVenues}
            toItem={(v) => ({ id: v.id, title: v.name, subtitle: [v.address, v.city].filter(Boolean).join(', ') })}
            onSelect={(v) => onSelect({ id: v.id, name: v.name })}
            disabled={disabled}
          />
        ))}

      {mode === 'manual' && (
        <>
          <TextInput
            style={[typography.bodyLarge, formStyles.pillInput]}
            placeholder="Nombre del lugar"
            placeholderTextColor={PLACEHOLDER}
            accessibilityLabel="Nombre del lugar"
            value={venueName}
            onChangeText={onChangeVenueName}
            editable={!disabled}
          />
          <TextInput
            style={[typography.bodyLarge, formStyles.pillInput]}
            placeholder="Dirección"
            placeholderTextColor={PLACEHOLDER}
            accessibilityLabel="Dirección"
            value={address}
            onChangeText={onChangeAddress}
            editable={!disabled}
          />
          <Text style={formStyles.hint}>Sin sala registrada el evento no aparecerá en el mapa.</Text>
        </>
      )}
    </View>
  );
}
