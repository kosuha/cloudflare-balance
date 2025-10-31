import type {
  D1Database,
  DurableObjectNamespace,
  KVNamespace,
  R2Bucket,
} from "@cloudflare/workers-types";

export interface Env {
  KV_CACHE: KVNamespace;
  D1_MAIN: D1Database;
  R2_ARCHIVE: R2Bucket;
  PORTFOLIO_HUB: DurableObjectNamespace;
  API_VERSION: string;
}

export interface RequestContext {
  request: Request;
  env: Env;
  executionCtx: ExecutionContext;
}
