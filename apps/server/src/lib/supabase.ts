/**
 * Acceso a Supabase desde el servidor usando la API REST (PostgREST)
 * con la clave service_role (by-pasa RLS).
 *
 * No añadimos @supabase/supabase-js como dependencia: para el servidor
 * solo necesitamos consultas tabla/RPC puntuales y fetch es suficiente.
 */

const SUPABASE_URL = process.env.SUPABASE_URL ?? '';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.warn(
    '[supabase] Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el .env del server',
  );
}

function restHeaders(json = false): HeadersInit {
  const headers: Record<string, string> = {
    apikey: SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
  };
  if (json) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

export class SupabaseRestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'SupabaseRestError';
  }
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return [];
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** GET de PostgREST, p.ej. sbGet('reviews', { event_id: 'eq.xxx', limit: '200' }) */
export async function sbGet<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T[]> {
  const url = new URL(`${SUPABASE_URL}/rest/v1/${path}`);
  for (const [key, value] of Object.entries(params ?? {})) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url, { headers: restHeaders() });
  const body = await parseBody(response);
  if (!response.ok) {
    throw new SupabaseRestError(
      response.status,
      `PostgREST GET ${path}: ${JSON.stringify(body)}`,
    );
  }
  return body as T[];
}

/** Llamada a una función RPC: POST /rest/v1/rpc/<fn> */
export async function sbRpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: restHeaders(true),
    body: JSON.stringify(args),
  });
  const body = await parseBody(response);
  if (!response.ok) {
    throw new SupabaseRestError(
      response.status,
      `PostgREST RPC ${fn}: ${JSON.stringify(body)}`,
    );
  }
  return body as T;
}

/**
 * UPSERT en una tabla. Hay que indicar las columnas del constraint UNIQUE
 * para que PostgREST sepa detectar el conflicto.
 */
export async function sbUpsert<T>(
  table: string,
  rows: Array<Record<string, unknown>>,
  onConflictColumns: string,
): Promise<T[]> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflictColumns}`,
    {
      method: 'POST',
      headers: {
        ...restHeaders(true),
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify(rows),
    },
  );
  const body = await parseBody(response);
  if (!response.ok) {
    throw new SupabaseRestError(
      response.status,
      `PostgREST UPSERT ${table}: ${JSON.stringify(body)}`,
    );
  }
  return body as T[];
}
