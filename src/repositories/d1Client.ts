import type { D1Database } from "@cloudflare/workers-types";

export class D1Client {
  constructor(private readonly db: D1Database) {}

  prepare(sql: string): D1PreparedStatement {
    // TODO: introduce statement caching if query set grows large.
    return this.db.prepare(sql);
  }

  async execute<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
    const statement = this.db.prepare(sql);
    if (params.length > 0) {
      statement.bind(...params);
    }

    const { results } = await statement.all<T>();
    return results ?? [];
  }
}
