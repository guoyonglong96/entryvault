// Local end-to-end demo (mock mode, no key, no network):
//   node demo.mjs
// Fills a sample profile -> validates -> generates packet -> shows per-field
// copy values -> exports adoption dashboard (mock excluded, real = 0).
import { buildPacket, dashboardExport, validateProfile } from "./src/packet.mjs";

const sample = {
  name: "Ada Builder",
  email: "ada@example.com",
  country: "China",
  github: "https://github.com/ada/entryvault",
  wallet: "0x" + "a".repeat(40),
  x: "@ada_builds",
  intro: "Independent developer building entry tooling",
};

const errors = validateProfile(sample);
console.log("1) validate:", errors.length ? errors : "OK");

const packet = buildPacket(sample);
console.log("\n2) packet (mock-demo-not-counted):");
console.log(JSON.stringify(packet, null, 2));

console.log("\n3) per-field copy values:");
for (const f of packet.fields) console.log(`   ${f.label}: ${f.value || "(empty)"}`);

console.log("\n4) adoption dashboard export (real runs only):");
console.log(JSON.stringify(dashboardExport([packet]), null, 2));
console.log("\nDemo OK — mock activity excluded from adoption counts.");
