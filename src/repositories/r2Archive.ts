import type { R2Bucket, R2ObjectBody, R2PutOptions } from "@cloudflare/workers-types";

export class R2ArchiveRepository {
  constructor(private readonly bucket: R2Bucket) {}

  async putObject(key: string, body: unknown, options: R2PutOptions = {}): Promise<void> {
    // NOTE: body 타입은 추후 유효성 검사를 추가해 Cloudflare의 put 시그니처를 엄격히 따르도록 확장한다.
    await this.bucket.put(key, body as never, {
      httpMetadata: {
        contentType: "application/octet-stream",
      },
      ...options,
    });
  }

  async getObject(key: string): Promise<R2ObjectBody | null> {
    return this.bucket.get(key);
  }
}
