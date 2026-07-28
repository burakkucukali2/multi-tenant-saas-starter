import type { DatabaseRow, IDatabaseClient, IQueryBuilder } from "@services/interfaces/database";
import type { DatabaseResult } from "@services/interfaces/types";

import { mapDatabaseError } from "@services/supabase/mappers";

type SupabaseQueryBuilder = {
  select: (...args: unknown[]) => SupabaseQueryBuilder;
  insert: (...args: unknown[]) => SupabaseQueryBuilder;
  update: (...args: unknown[]) => SupabaseQueryBuilder;
  upsert: (...args: unknown[]) => SupabaseQueryBuilder;
  delete: (...args: unknown[]) => SupabaseQueryBuilder;
  eq: (...args: unknown[]) => SupabaseQueryBuilder;
  neq: (...args: unknown[]) => SupabaseQueryBuilder;
  in: (...args: unknown[]) => SupabaseQueryBuilder;
  gt: (...args: unknown[]) => SupabaseQueryBuilder;
  is: (...args: unknown[]) => SupabaseQueryBuilder;
  order: (...args: unknown[]) => SupabaseQueryBuilder;
  limit: (...args: unknown[]) => SupabaseQueryBuilder;
  range: (...args: unknown[]) => SupabaseQueryBuilder;
  maybeSingle: () => Promise<{ data: unknown; error: unknown }>;
  single: () => Promise<{ data: unknown; error: unknown }>;
  then: PromiseLike<DatabaseResult<unknown>>["then"];
};

class SupabaseQueryBuilderAdapter<T extends DatabaseRow = DatabaseRow> implements IQueryBuilder<T> {
  constructor(private readonly builder: SupabaseQueryBuilder) {}

  select(columns?: string, options?: { count?: "exact"; head?: boolean }) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.select(columns, options) as SupabaseQueryBuilder);
  }

  insert(values: unknown | unknown[]) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.insert(values) as SupabaseQueryBuilder);
  }

  update(values: Record<string, unknown>) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.update(values) as SupabaseQueryBuilder);
  }

  upsert(
    values: unknown | unknown[],
    options?: { onConflict?: string; ignoreDuplicates?: boolean }
  ) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.upsert(values, options) as SupabaseQueryBuilder);
  }

  delete() {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.delete() as SupabaseQueryBuilder);
  }

  eq(column: string, value: unknown) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.eq(column, value) as SupabaseQueryBuilder);
  }

  neq(column: string, value: unknown) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.neq(column, value) as SupabaseQueryBuilder);
  }

  in(column: string, values: readonly unknown[]) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.in(column, values) as SupabaseQueryBuilder);
  }

  gt(column: string, value: unknown) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.gt(column, value) as SupabaseQueryBuilder);
  }

  is(column: string, value: null) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.is(column, value) as SupabaseQueryBuilder);
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.order(column, options) as SupabaseQueryBuilder);
  }

  limit(count: number) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.limit(count) as SupabaseQueryBuilder);
  }

  range(from: number, to: number) {
    return new SupabaseQueryBuilderAdapter<T>(this.builder.range(from, to) as SupabaseQueryBuilder);
  }

  async maybeSingle(): Promise<DatabaseResult<T>> {
    const { data, error } = await this.builder.maybeSingle();
    return { data: data as T | null, error: mapDatabaseError(error as { message: string } | null) };
  }

  async single(): Promise<DatabaseResult<T>> {
    const { data, error } = await this.builder.single();
    return { data: data as T | null, error: mapDatabaseError(error as { message: string } | null) };
  }

  then<TResult1 = DatabaseResult<T>, TResult2 = never>(
    onfulfilled?: ((value: DatabaseResult<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.toResult().then(onfulfilled, onrejected);
  }

  private async toResult(): Promise<DatabaseResult<T>> {
    const { data, error, count } = await (this.builder as unknown as Promise<{
      data: unknown;
      error: unknown;
      count?: number | null;
    }>);
    return {
      data: data as T | null,
      error: mapDatabaseError(error as { message: string } | null),
      count: count ?? null,
    };
  }
}

type SupabaseDatabaseClient = {
  from: (table: string) => SupabaseQueryBuilder;
  rpc: (fn: string, params?: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
};

export class SupabaseDatabaseAdapter implements IDatabaseClient {
  constructor(private readonly client: SupabaseDatabaseClient) {}

  from(table: string): IQueryBuilder {
    return new SupabaseQueryBuilderAdapter(this.client.from(table));
  }

  async rpc<T>(fn: string, params?: Record<string, unknown>): Promise<DatabaseResult<T>> {
    const { data, error } = await this.client.rpc(fn, params);
    return { data: data as T | null, error: mapDatabaseError(error as { message: string } | null) };
  }
}

export function wrapDatabaseClient(client: SupabaseDatabaseClient): IDatabaseClient {
  return new SupabaseDatabaseAdapter(client);
}
