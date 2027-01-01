import { connection, NextResponse } from "next/server";
import {
  lookupDomainRecord,
  lookupTldMatrix,
  normalizeDomainInput,
  SUGGESTION_TLDS,
  type DomainWhoisRecord,
  type TldSuggestionItem,
} from "@/lib/domain-whois";
import {
  getDynadotConfig,
  isDynadotConfigured,
  searchDynadotDomains,
} from "@/lib/dynadot";

export async function GET(request: Request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawDomain = searchParams.get("domain") ?? "";
  const includeMatrix = searchParams.get("matrix") !== "0";

  const normalized = normalizeDomainInput(rawDomain);
  if ("error" in normalized) {
    return NextResponse.json({ ok: false, error: normalized.error }, { status: 400 });
  }

  const { domain, baseName, tld } = normalized;
  const dynadotEnabled = isDynadotConfigured();
  const dynadotCfg = getDynadotConfig();

  const matrixTargets = includeMatrix
    ? Array.from(new Set(SUGGESTION_TLDS.filter((ext) => ext !== tld))).map(
        (ext) => `${baseName}.${ext}`
      )
    : [];

  const [primaryRaw, matrixRaw, dynadotBatch] = await Promise.all([
    lookupDomainRecord(domain, baseName, tld),
    includeMatrix ? lookupTldMatrix(baseName, tld) : Promise.resolve([]),
    dynadotEnabled
      ? searchDynadotDomains([domain, ...matrixTargets], dynadotCfg.currency)
      : Promise.resolve(null),
  ]);

  let primary: DomainWhoisRecord = primaryRaw;
  let suggestions: TldSuggestionItem[] = matrixRaw;

  if (dynadotBatch?.ok) {
    const primaryDyna = dynadotBatch.results[domain];
    if (primaryDyna) {
      primary = {
        ...primaryRaw,
        status:
          primaryDyna.available === true
            ? "available"
            : primaryDyna.available === false
              ? "registered"
              : primaryRaw.status,
        source: primaryRaw.source === "none" ? "dynadot" : primaryRaw.source,
        price: primaryDyna.price,
        currency: primaryDyna.currency,
        premium: primaryDyna.premium,
        note: primaryDyna.error ? `${primaryRaw.note ? `${primaryRaw.note} ` : ""}${primaryDyna.error}` : primaryRaw.note,
      };
    }

    suggestions = matrixRaw.map((item) => {
      const dynaItem = dynadotBatch.results[item.domain];
      if (!dynaItem) return item;
      return {
        ...item,
        status:
          dynaItem.available === true
            ? "available"
            : dynaItem.available === false
              ? "registered"
              : item.status,
        price: dynaItem.price,
        currency: dynaItem.currency,
        premium: dynaItem.premium,
      };
    });
  }

  return NextResponse.json({
    ok: true,
    primary,
    suggestions,
    provider: {
      dynadotEnabled,
      dynadotSandbox: dynadotCfg.sandbox,
      dynadotError: dynadotBatch && !dynadotBatch.ok ? dynadotBatch.error : null,
    },
  });
}
