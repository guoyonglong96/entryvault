// EntryVault core logic — pure, dependency-free, shared by demo page logic,
// CLI demo and tests. No network, no keys, no Terminal 3 calls here.
// Real T3 connection lives in src/t3-connect.ts (needs user's own API key).

export const TEMPLATE_ID = "terminal3-build-scale-grant";

export const PROFILE_FIELDS = [
  { key: "name", label: "Display name", required: true },
  { key: "email", label: "Email", required: true },
  { key: "country", label: "Country", required: false },
  { key: "github", label: "GitHub URL", required: false },
  { key: "wallet", label: "Wallet address", required: false },
  { key: "x", label: "X handle", required: false },
  { key: "intro", label: "One-line intro", required: false },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WALLET_RE = /^0x[0-9a-fA-F]{40}$/;

/** Trim + drop unknown keys. Returns a clean profile object. */
export function normalizeProfile(input = {}) {
  const out = {};
  for (const { key } of PROFILE_FIELDS) {
    const v = input[key];
    out[key] = typeof v === "string" ? v.trim() : "";
  }
  return out;
}

/** Returns list of human-readable errors; empty list = valid. */
export function validateProfile(input = {}) {
  const p = normalizeProfile(input);
  const errors = [];
  for (const { key, label, required } of PROFILE_FIELDS) {
    if (required && !p[key]) errors.push(`${label} is required`);
  }
  if (p.email && !EMAIL_RE.test(p.email)) errors.push("Email looks invalid");
  if (p.github && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(p.github))
    errors.push("GitHub URL should look like https://github.com/you/repo");
  if (p.wallet && !WALLET_RE.test(p.wallet))
    errors.push("Wallet address should be 0x + 40 hex characters");
  if (p.x && !/^@?[A-Za-z0-9_]{1,15}$/.test(p.x))
    errors.push("X handle should be @name (letters, digits, underscore)");
  return errors;
}

/**
 * Build a ready-to-paste submission packet.
 * mode: "mock-demo-not-counted" (local, no key) or "real-t3" (own key + DID).
 * Real mode requires a DID; mock mode never fabricates one.
 */
export function buildPacket(input, { mode = "mock-demo-not-counted", did = null, now = new Date() } = {}) {
  const errors = validateProfile(input);
  if (errors.length) throw new Error(`Invalid profile: ${errors.join("; ")}`);
  if (mode === "real-t3" && !did) throw new Error("real-t3 mode requires the tenant DID from authenticate()");
  if (mode !== "mock-demo-not-counted" && mode !== "real-t3") throw new Error(`Unknown mode: ${mode}`);
  const profile = normalizeProfile(input);
  if (profile.x && !profile.x.startsWith("@")) profile.x = "@" + profile.x;
  return {
    template: TEMPLATE_ID,
    mode,
    countedAsAdoption: mode === "real-t3",
    did: mode === "real-t3" ? did : null,
    profile,
    // Per-field values for one-click copy into each form field.
    fields: PROFILE_FIELDS.map(({ key, label }) => ({ key, label, value: profile[key] })),
    generatedAt: now.toISOString(),
  };
}

/**
 * Adoption dashboard export. Only real-t3 packets count; mock packets are
 * tallied separately and excluded from uniqueDids/packets/credits.
 * creditsByDid: optional map DID -> credits consumed (from real T3 runs).
 */
export function dashboardExport(packets = [], creditsByDid = {}) {
  const real = packets.filter((p) => p && p.mode === "real-t3" && p.did);
  const mock = packets.filter((p) => p && p.mode === "mock-demo-not-counted");
  const uniqueDids = [...new Set(real.map((p) => p.did))];
  const credits = uniqueDids.reduce((sum, d) => sum + (Number(creditsByDid[d]) || 0), 0);
  return {
    template: TEMPLATE_ID,
    uniqueDids: uniqueDids.length,
    dids: uniqueDids,
    packetsReal: real.length,
    creditsConsumed: credits,
    mockPacketsExcluded: mock.length,
    note: "Mock demo activity is never counted as adoption.",
  };
}
