import { useCallback, useEffect, useState } from 'react';

import { fetchArtistDetail, type ArtistDetail } from '../artist-api';

export type ArtistDetailStatus = 'loading' | 'success' | 'error';

export function useArtistDetail(artistId: string | null) {
  const [detail, setDetail] = useState<ArtistDetail | null>(null);
  const [status, setStatus] = useState<ArtistDetailStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!artistId) return;
    let cancelled = false;
    setDetail(null);
    setStatus('loading');
    fetchArtistDetail(artistId)
      .then((result) => {
        if (cancelled) return;
        setDetail(result);
        setStatus('success');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [artistId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { detail, status, retry };
}
