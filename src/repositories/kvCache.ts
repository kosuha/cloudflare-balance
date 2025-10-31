import type { KVNamespace } from "@cloudflare/workers-types";

export class KvCacheRepository {
  constructor(private readonly kv: KVNamespace) {}

  async getJson<T>(key: string): Promise<T | null> {
    // TODO: evaluate caching strategy and TTL policy
    const cached = await this.kv.get(key, "json");
    return (cached as T | null) ?? null;
  }

  async putJson(key: string, value: unknown, ttlSeconds = 5): Promise<void> {
    await this.kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
  }
}
