/**
 * Mock del query builder de Supabase (`supabase.from(...)`).
 * Cada método encadenable devuelve el mismo builder y se registra como jest.fn, así los
 * tests pueden comprobar qué tabla, columnas, filtros y orden se han pedido.
 * El builder es «thenable»: al hacer `await` resuelve con `{ data, error }`.
 */
export interface QueryResult {
  data: unknown;
  error: unknown;
}

const CHAIN_METHODS = ['select', 'insert', 'delete', 'eq', 'in', 'order', 'limit', 'returns'] as const;
type ChainMethod = (typeof CHAIN_METHODS)[number];

export type QueryBuilderMock = { [K in ChainMethod]: jest.Mock } & PromiseLike<QueryResult>;

export function createQueryBuilder(result: QueryResult = { data: [], error: null }): QueryBuilderMock {
  const builder = {} as QueryBuilderMock;
  for (const method of CHAIN_METHODS) {
    builder[method] = jest.fn(() => builder);
  }
  builder.then = (onFulfilled, onRejected) => Promise.resolve(result).then(onFulfilled, onRejected);
  return builder;
}
