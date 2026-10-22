import { useCallback, useEffect, useState } from 'react';

import { fetchEventDetail, type EventDetail } from '../event-api';

export type EventDetailStatus = 'loading' | 'success' | 'error';

export function useEventDetail(eventId: string | null) {
  const [detail, setDetail] = useState<EventDetail | null>(null);
  const [status, setStatus] = useState<EventDetailStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    setDetail(null);
    setStatus('loading');
    fetchEventDetail(eventId)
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
  }, [eventId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { detail, status, retry };
}
