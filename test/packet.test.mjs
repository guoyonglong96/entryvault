import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeProfile, validateProfile, buildPacket, dashboardExport } from "../src/packet.mjs";

const good = {
  name: "  Ada Builder ",
  email: "ada@example.com",
  country: "China",
  github: "https://github.com/ada/entryvault",
  wallet: "0x" + "a".repeat(40),
  x: "ada_builds",
  intro: "Independent developer",
  junk: "dropped",
};

test("normalize trims and drops unknown keys", () => {
  const p = normalizeProfile(good);
  assert.equal(p.name, "Ada Builder");
  assert.equal("junk" in p, false);
});

test("valid profile passes; missing/invalid fields reported", () => {
  assert.deepEqual(validateProfile(good), []);
  const errs = validateProfile({ name: "", email: "nope", wallet: "0x123", github: "http://x" });
  assert.ok(errs.some((e) => e.includes("Display name")));
  assert.ok(errs.some((e) => e.includes("Email")));
  assert.ok(errs.some((e) => e.includes("Wallet")));
  assert.ok(errs.some((e) => e.includes("GitHub")));
});

test("mock packet: labelled, no DID, not counted, x gets @", () => {
  const pkt = buildPacket(good, { now: new Date("2026-12-08T00:00:00Z") });
  assert.equal(pkt.mode, "mock-demo-not-counted");
  assert.equal(pkt.countedAsAdoption, false);
  assert.equal(pkt.did, null);
  assert.equal(pkt.profile.x, "@ada_builds");
  assert.equal(pkt.fields.length, 7);
  assert.equal(pkt.generatedAt, "2026-12-08T00:00:00.000Z");
});

test("real packet requires DID; invalid profile throws", () => {
  assert.throws(() => buildPacket(good, { mode: "real-t3" }), /requires the tenant DID/);
  const pkt = buildPacket(good, { mode: "real-t3", did: "did:t3n:example" });
  assert.equal(pkt.countedAsAdoption, true);
  assert.throws(() => buildPacket({}), /Invalid profile/);
});

test("dashboard counts real only, dedupes DIDs, sums credits", () => {
  const mock = buildPacket(good);
  const r1 = buildPacket(good, { mode: "real-t3", did: "did:t3n:aaa" });
  const r2 = buildPacket(good, { mode: "real-t3", did: "did:t3n:aaa" });
  const r3 = buildPacket(good, { mode: "real-t3", did: "did:t3n:bbb" });
  const d = dashboardExport([mock, r1, r2, r3], { "did:t3n:aaa": 3, "did:t3n:bbb": 2 });
  assert.equal(d.uniqueDids, 2);
  assert.equal(d.packetsReal, 3);
  assert.equal(d.creditsConsumed, 5);
  assert.equal(d.mockPacketsExcluded, 1);
  assert.deepEqual(dashboardExport([]).uniqueDids, 0);
});
