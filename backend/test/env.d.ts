/// <reference types="@cloudflare/vitest-pool-workers" />

declare module "*.sql?raw" {
  const sql: string;
  export default sql;
}

declare module "cloudflare:test" {
  // Make our worker bindings visible on `env` in tests.
  interface ProvidedEnv {
    DB: D1Database;
    RECEIPTS: R2Bucket;
    AUTH_SECRET: string;
    ENVIRONMENT: string;
    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;
    REFRESH_TOKEN_ENC_KEY: string;
    GEMINI_API_KEY: string;
    AI_PROVIDER: string;
    AI_MODEL: string;
    CAPTURE_EMAIL_DOMAIN: string;
    // Optional on purpose, and the type is the assertion: this one is a
    // secret that wrangler.toml must NOT declare, so `undefined` is the
    // correct production shape. See test/allowlist-config.test.ts.
    ALLOWED_EMAILS?: string;
    // A secret in production like ALLOWED_EMAILS; vitest.config.ts
    // injects a two-address list so the feedback route tests have
    // admins to mail. Optional so a test can override it away.
    ADMIN_EMAILS?: string;
    // A var in wrangler.toml (empty there); vitest.config.ts pins a
    // configured sender so the route tests reach the sender at all.
    FEEDBACK_FROM: string;
  }
}

// Vite's import.meta.glob, which the workers pool resolves at build
// time (it has no `fs`). Declared here rather than pulling in
// vite/client's types, which would also add DOM-flavoured globals.
interface ImportMeta {
  glob(
    pattern: string,
    options?: { query?: string; import?: string; eager?: boolean },
  ): Record<string, unknown>;
}
