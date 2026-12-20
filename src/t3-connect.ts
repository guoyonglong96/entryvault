// Official T3 ADK quickstart pattern (docs.terminal3.io/developers/adk/get-started/quickstart)
// Key comes from env only — never hardcode, never commit.
import { T3nClient, setEnvironment, loadWasmComponent, resolveTrustAnchor, eth_get_address, metamask_sign, createEthAuthInput } from "@terminal3/t3n-sdk";
setEnvironment("testnet");
const key = process.env.T3N_API_KEY;
if (!key) throw new Error("Set T3N_API_KEY (claim page) first");
const wasmComponent = await loadWasmComponent();
const address = eth_get_address(key);
const t3n = new T3nClient({ trustAnchor: await resolveTrustAnchor("testnet"), wasmComponent, handlers: { EthSign: metamask_sign(address, undefined, key) } });
await t3n.handshake();
const did = await t3n.authenticate(createEthAuthInput(address));
console.log("Connected as:", did.value); // tenantDid — verify prefix did:t3n: vs did:terminal3: on first real run
