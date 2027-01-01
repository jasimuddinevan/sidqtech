import { Socket } from "node:net";

export interface Port43WhoisResult {
  whoisServer: string | null;
  rawText: string | null;
  registrar: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  expiresAt: string | null;
  registrantOrg: string | null;
  registrantCountry: string | null;
  statuses: string[];
  nameservers: string[];
  notFound: boolean;
}

const KNOWN_WHOIS_SERVERS: Record<string, string> = {
  io: "whois.nic.io",
  ai: "whois.nic.ai",
  co: "whois.registry.co",
  bd: "whois.btcl.net.bd",
  uk: "whois.nic.uk",
  de: "whois.denic.de",
  ca: "whois.cira.ca",
  au: "whois.auda.org.au",
  in: "whois.registry.in",
  me: "whois.nic.me",
  sh: "whois.nic.sh",
};

function queryRawSocketWhois(
  server: string,
  query: string,
  timeoutMs = 1500
): Promise<string | null> {
  return new Promise((resolve) => {
    const socket = new Socket();
    let buffer = "";
    let settled = false;

    const finish = (val: string | null) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(val);
    };

    socket.setTimeout(timeoutMs);
    socket.on("timeout", () => finish(buffer.trim() || null));
    socket.on("error", () => finish(null));
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      if (buffer.length > 64000) finish(buffer);
    });
    socket.on("end", () => finish(buffer.trim() || null));

    socket.connect(43, server, () => {
      socket.write(`${query}\r\n`);
    });
  });
}

function matchLine(text: string, patterns: RegExp[]): string | null {
  for (const re of patterns) {
    const m = text.match(re);
    if (m?.[1]?.trim()) return m[1].trim();
  }
  return null;
}

/**
 * Fallback international Port 43 WHOIS probe for ccTLDs / TLDs without public JSON RDAP.
 */
export async function lookupPort43Whois(
  domain: string,
  tld: string
): Promise<Port43WhoisResult | null> {
  const rootTld = tld.split(".").pop() ?? tld;
  // whois.btcl.net.bd drops TCP 43 from cloud egress; rely on fast DNS for .bd/.com.bd
  if (rootTld === "bd") return null;

  let server = KNOWN_WHOIS_SERVERS[rootTld] ?? null;

  if (!server) {
    const ianaRaw = await queryRawSocketWhois("whois.iana.org", rootTld, 1500);
    if (ianaRaw) {
      const refer = ianaRaw.match(/^refer:\s*(.+)$/im);
      if (refer?.[1]) server = refer[1].trim().toLowerCase();
    }
  }

  if (!server) return null;

  const rawText = await queryRawSocketWhois(server, domain, 1600);
  if (!rawText) return null;

  const notFound =
    /^(?:no match for|not found|no entries found|domain not found|status:\s*free|no object found)/im.test(
      rawText
    );

  const registrar = matchLine(rawText, [
    /^Registrar:\s*(.+)$/im,
    /^Sponsoring Registrar:\s*(.+)$/im,
    /^Registrar Name:\s*(.+)$/im,
  ]);
  const createdAt = matchLine(rawText, [
    /^Creation Date:\s*(.+)$/im,
    /^Created On:\s*(.+)$/im,
    /^Registered on:\s*(.+)$/im,
  ]);
  const expiresAt = matchLine(rawText, [
    /^Registry Expiry Date:\s*(.+)$/im,
    /^Registrar Registration Expiration Date:\s*(.+)$/im,
    /^Expiry Date:\s*(.+)$/im,
    /^Expiration Date:\s*(.+)$/im,
  ]);
  const updatedAt = matchLine(rawText, [
    /^Updated Date:\s*(.+)$/im,
    /^Last Updated On:\s*(.+)$/im,
  ]);
  const registrantOrg = matchLine(rawText, [
    /^Registrant Organization:\s*(.+)$/im,
    /^Registrant Org:\s*(.+)$/im,
  ]);
  const registrantCountry = matchLine(rawText, [/^Registrant Country:\s*(.+)$/im]);

  const statuses = Array.from(
    new Set(
      [...rawText.matchAll(/^(?:Domain )?Status:\s*([^\s(#\r\n]+)/gim)].map((m) =>
        m[1].trim()
      )
    )
  ).slice(0, 12);

  const nameservers = Array.from(
    new Set(
      [...rawText.matchAll(/^Name Server:\s*([^\s\r\n]+)/gim)].map((m) =>
        m[1].trim().toLowerCase().replace(/\.$/, "")
      )
    )
  ).slice(0, 12);

  return {
    whoisServer: server,
    rawText,
    registrar,
    createdAt,
    updatedAt,
    expiresAt,
    registrantOrg,
    registrantCountry,
    statuses,
    nameservers,
    notFound,
  };
}
