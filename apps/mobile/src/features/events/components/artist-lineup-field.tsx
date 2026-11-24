import { useSearchArtists, type ArtistOption } from '../api/search-artists';
import { MAX_EXTRA_ARTISTS } from '../schemas/create-event';
import { Divider, Section, SelectedPill } from './form-ui';
import { SearchList } from './search-list';

export type LineupArtist = { id: string; name: string };

type Props = {
  // Principal: editable solo si organiza una sala
  main: LineupArtist | null;
  mainEditable: boolean;
  onChangeMain: (artist: LineupArtist | null) => void;
  extras: LineupArtist[];
  onChangeExtras: (artists: LineupArtist[]) => void;
  mainError?: string;
  extrasError?: string;
  disabled?: boolean;
};

const toItem = (a: ArtistOption) => ({ id: a.id, title: a.name, subtitle: a.city });

// Secciones «Artista principal» y «Artistas adicionales»
export function ArtistLineupField({
  main, mainEditable, onChangeMain, extras, onChangeExtras, mainError, extrasError, disabled,
}: Props) {
  const takenIds = [...(main ? [main.id] : []), ...extras.map((a) => a.id)];

  return (
    <>
      <Section label={`Artista principal${mainEditable ? ' (opcional)' : ''}`} error={mainError}>
        {main ? (
          <SelectedPill
            label={main.name}
            onRemove={mainEditable ? () => onChangeMain(null) : undefined}
            disabled={disabled}
          />
        ) : (
          <SearchList<ArtistOption>
            placeholder="Buscar artista"
            useSearch={useSearchArtists}
            toItem={toItem}
            excludeIds={takenIds}
            onSelect={(a) => onChangeMain({ id: a.id, name: a.name })}
            disabled={disabled}
          />
        )}
      </Section>
      <Divider />

      <Section label={`Artistas adicionales (${extras.length}/${MAX_EXTRA_ARTISTS})`} error={extrasError}>
        {extras.map((a) => (
          <SelectedPill
            key={a.id}
            label={a.name}
            onRemove={() => onChangeExtras(extras.filter((x) => x.id !== a.id))}
            disabled={disabled}
          />
        ))}
        {extras.length < MAX_EXTRA_ARTISTS && (
          <SearchList<ArtistOption>
            placeholder="Añadir artista"
            useSearch={useSearchArtists}
            toItem={toItem}
            excludeIds={takenIds}
            onSelect={(a) => onChangeExtras([...extras, { id: a.id, name: a.name }])}
            disabled={disabled}
          />
        )}
      </Section>
    </>
  );
}
