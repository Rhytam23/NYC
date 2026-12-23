// Creates a signed token for an edge gateway.
// Usage: HARDWARE_EDGE_JWT_SECRET=... npm run hardware:token -- gw-block-a [days]
import { createHmac } from "node:crypto";

const [gatewayId, days = "365"] = process.argv.slice(2);
const secret = process.env.HARDWARE_EDGE_JWT_SECRET;

if (!gatewayId || !secret || !(Number(days) > 0)) {
  console.error("Usage: HARDWARE_EDGE_JWT_SECRET=... npm run hardware:token -- <gateway_id> [days]");
  process.exit(1);
}

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const unsigned = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
  sub: gatewayId,
  gateway_id: gatewayId,
  iat: now,
  exp: now + Math.round(Number(days) * 86400),
})}`;

console.log(`${unsigned}.${createHmac("sha256", secret).update(unsigned).digest("base64url")}`);
