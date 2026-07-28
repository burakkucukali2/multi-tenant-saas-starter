import type { DatabaseResult } from "@services/interfaces/types";

export interface DatabaseRow {
  [key: string]: unknown;
}

export interface IQueryBuilder<T extends DatabaseRow = DatabaseRow>
  extends PromiseLike<DatabaseResult<T>> {
  select(columns?: string, options?: { count?: "exact"; head?: boolean }): IQueryBuilder<T>;
  insert(values: unknown | unknown[]): IQueryBuilder<T>;
  update(values: Record<string, unknown>): IQueryBuilder<T>;
  upsert(
    values: unknown | unknown[],
    options?: { onConflict?: string; ignoreDuplicates?: boolean }
  ): IQueryBuilder<T>;
  delete(): IQueryBuilder<T>;
  eq(column: string, value: unknown): IQueryBuilder<T>;
  neq(column: string, value: unknown): IQueryBuilder<T>;
  in(column: string, values: readonly unknown[]): IQueryBuilder<T>;
  gt(column: string, value: unknown): IQueryBuilder<T>;
  is(column: string, value: null): IQueryBuilder<T>;
  order(
    column: string,
    options?: { ascending?: boolean; nullsFirst?: boolean }
  ): IQueryBuilder<T>;
  limit(count: number): IQueryBuilder<T>;
  range(from: number, to: number): IQueryBuilder<T>;
  maybeSingle(): Promise<DatabaseResult<T>>;
  single(): Promise<DatabaseResult<T>>;
}

export interface IDatabaseClient {
  from(table: string): IQueryBuilder;
  rpc<T = unknown>(
    fn: string,
    params?: Record<string, unknown>
  ): Promise<DatabaseResult<T>>;
}
