export type D1Param = string | number | boolean | null;

export interface D1Config {
  accountId: string;
  databaseId: string;
  apiToken: string;
}

export interface D1QueryMeta {
  changed_db?: boolean;
  changes?: number;
  duration?: number;
  last_row_id?: number;
  rows_read?: number;
  rows_written?: number;
  served_by_colo?: string;
}

export interface D1StatementResult<T = Record<string, unknown>> {
  success: boolean;
  meta: D1QueryMeta;
  results: T[];
}

interface CloudflareD1Envelope<T = Record<string, unknown>> {
  success: boolean;
  errors?: Array<{ code: number; message: string }>;
  messages?: Array<{ code?: number; message?: string }>;
  result?: Array<D1StatementResult<T>>;
}

export interface D1StatementInput {
  sql: string;
  params?: readonly D1Param[];
}

const RETRYABLE_HTTP_STATUS = new Set([429, 502, 503, 504]);

export function getD1Config(): D1Config | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? "";
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() ?? "";
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim() ?? "";

  if (!accountId || !databaseId || !apiToken) {
    return null;
  }

  return { accountId, databaseId, apiToken };
}

export function isD1Configured(): boolean {
  return getD1Config() !== null;
}

function serializeParams(
  params: readonly D1Param[] | undefined
): Array<string | number | null> | undefined {
  if (!params || params.length === 0) return undefined;
  return params.map((value) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "boolean") return value ? 1 : 0;
    if (typeof value === "number") return Number.isFinite(value) ? value : null;
    return String(value);
  });
}

async function postD1Query<T>(
  body: Record<string, unknown>,
  { allowRetry, cacheMode }: { allowRetry: boolean; cacheMode?: RequestCache }
): Promise<D1StatementResult<T>[]> {
  const cfg = getD1Config();
  if (!cfg) {
    throw new Error(
      "Cloudflare D1 is not configured (missing CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, or CLOUDFLARE_API_TOKEN)."
    );
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    cfg.accountId
  )}/d1/database/${encodeURIComponent(cfg.databaseId)}/query`;

  const maxAttempts = allowRetry ? 2 : 1;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const fetchOptions: RequestInit = {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      };
      if (cacheMode) {
        fetchOptions.cache = cacheMode;
      }

      const response = await fetch(endpoint, fetchOptions);

      const payload = (await response.json()) as CloudflareD1Envelope<T>;

      if (!response.ok || !payload.success) {
        const message =
          payload.errors?.map((err) => `${err.code}: ${err.message}`).join("; ") ||
          `Cloudflare D1 HTTP ${response.status}`;

        if (allowRetry && attempt < maxAttempts && RETRYABLE_HTTP_STATUS.has(response.status)) {
          lastError = new Error(message);
          continue;
        }
        throw new Error(message);
      }

      const statements = payload.result ?? [];
      const failedStmt = statements.find((stmt) => !stmt.success);
      if (failedStmt) {
        throw new Error("Cloudflare D1 statement execution reported failure.");
      }

      return statements;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown Cloudflare D1 request failure.");
      if (!allowRetry || attempt >= maxAttempts) {
        throw lastError;
      }
    }
  }

  throw lastError ?? new Error("Cloudflare D1 request failed.");
}

/**
 * Runs a single parameterized SQL query against Cloudflare D1 via the REST API.
 * Always bind untrusted inputs with `?` placeholders in `params` — never interpolate SQL.
 */
export async function queryD1<T = Record<string, unknown>>(
  sql: string,
  params: readonly D1Param[] = [],
  options: { readOnly?: boolean; cacheMode?: RequestCache } = {}
): Promise<D1StatementResult<T>> {
  const isReadOnly =
    options.readOnly ?? /^\s*(SELECT|WITH|EXPLAIN)\b/i.test(sql);
  const serialized = serializeParams(params);
  const body = serialized ? { sql, params: serialized } : { sql };
  const results = await postD1Query<T>(body, {
    allowRetry: isReadOnly,
    cacheMode: options.cacheMode,
  });
  return results[0] ?? { success: true, meta: {}, results: [] };
}

/**
 * Executes a write statement (`INSERT`, `UPDATE`, `DELETE`, DDL) with zero implicit retry.
 */
export async function executeD1(
  sql: string,
  params: readonly D1Param[] = []
): Promise<D1QueryMeta> {
  const statement = await queryD1(sql, params, {
    readOnly: false,
    cacheMode: "no-store",
  });
  return statement.meta;
}

/**
 * Runs multiple parameterized SQL statements inside one D1 batch call.
 */
export async function batchD1<T = Record<string, unknown>>(
  statements: readonly D1StatementInput[],
  options: { readOnly?: boolean; cacheMode?: RequestCache } = {}
): Promise<D1StatementResult<T>[]> {
  if (statements.length === 0) return [];
  const batch = statements.map((stmt) => {
    const serialized = serializeParams(stmt.params);
    return serialized ? { sql: stmt.sql, params: serialized } : { sql: stmt.sql };
  });
  return postD1Query<T>(
    { batch },
    { allowRetry: Boolean(options.readOnly), cacheMode: options.cacheMode }
  );
}

/**
 * Lightweight connectivity verification for health checks.
 */
export async function pingD1(): Promise<{ ok: true; latencyMs: number; colo?: string }> {
  const started = performance.now();
  const res = await queryD1<{ ok: number }>("SELECT 1 AS ok;", [], {
    readOnly: true,
    cacheMode: "no-store",
  });
  return {
    ok: true,
    latencyMs: Math.round(performance.now() - started),
    ...(res.meta.served_by_colo ? { colo: res.meta.served_by_colo } : {}),
  };
}
