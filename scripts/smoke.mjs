#!/usr/bin/env node
/**
 * Smoke test deployed or local URLs: `/`, `/api/health`, `/isr-demo`.
 * Usage: BASE_URL=https://example.com node scripts/smoke.mjs
 *    or: node scripts/smoke.mjs https://example.com
 */

const baseArg = process.argv[2] ?? process.env.BASE_URL;
if (!baseArg) {
  console.error(
    "Set BASE_URL or pass the site origin as the first argument, e.g.\n" +
      "  BASE_URL=https://abc.cloudfront.net node scripts/smoke.mjs",
  );
  process.exit(1);
}

const base = new URL(baseArg.endsWith("/") ? baseArg : `${baseArg}/`);
const paths = ["/", "/api/health", "/isr-demo"];

async function main() {
  for (const p of paths) {
    const url = new URL(p, base);
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) {
      console.error(`FAIL ${url.href} -> ${res.status}`);
      process.exit(1);
    }
    console.log(`OK ${url.pathname} ${res.status}`);
  }
  console.log("smoke: all checks passed");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
