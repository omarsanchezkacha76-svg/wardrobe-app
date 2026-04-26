import { readFileSync, existsSync } from "fs";

// Parse .env.local manually
const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
    .filter(([k]) => k)
);

const SUPABASE_URL = env["EXPO_PUBLIC_SUPABASE_URL"];
const ANON_KEY    = env["EXPO_PUBLIC_SUPABASE_ANON_KEY"];

if (!SUPABASE_URL || !ANON_KEY) {
  console.error("Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

// Use real test image if available, otherwise fail with a clear message
const TEST_IMAGE_PATH = "zara_label_test.png";
let base64Image;

if (existsSync(TEST_IMAGE_PATH)) {
  const buf = readFileSync(TEST_IMAGE_PATH);
  base64Image = buf.toString("base64");
  console.log(`Using real image: ${TEST_IMAGE_PATH} (${(buf.length / 1024).toFixed(1)} KB)`);
} else {
  console.error(`\n⚠  Test image not found: ${TEST_IMAGE_PATH}`);
  console.error("   Drop a real clothing label photo at that path and re-run.\n");
  console.error("   Falling back to 1×1 blank PNG (will return all-null — this is expected).\n");
  // 1×1 transparent PNG — only useful to verify the endpoint responds
  base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
}

const url = `${SUPABASE_URL}/functions/v1/claude-proxy`;
console.log("URL:     ", url);
console.log("Anon key:", ANON_KEY.slice(0, 20) + "…");
console.log();

const res = await fetch(url, {
  method: "POST",
  headers: {
    "Content-Type":  "application/json",
    "apikey":        ANON_KEY,
    "Authorization": `Bearer ${ANON_KEY}`,
  },
  body: JSON.stringify({
    action: "scan_label",
    payload: { base64Image },
  }),
});

console.log("Status:", res.status, res.statusText);
console.log();

const body = await res.text();
let parsed;
try {
  parsed = JSON.parse(body);
  console.log("Body (JSON):", JSON.stringify(parsed, null, 2));
} catch {
  console.log("Body (raw):", body);
  process.exit(1);
}

// Validation report
console.log("\n--- VALIDATION ---");
const checks = [
  ["brand",     parsed.brand,     (v) => !!v],
  ["type",      parsed.type,      (v) => !!v && v !== "prenda de ropa" && v !== "clothing item"],
  ["size",      parsed.size,      (v) => !!v],
  ["colors",    parsed.colors,    (v) => Array.isArray(v) && v.length > 0],
  ["category",  parsed.category,  (v) => !!v],
  ["image_url", parsed.image_url, (v) => typeof v === "string" && v.startsWith("http")],
];

let allOk = true;
for (const [field, value, check] of checks) {
  const ok = check(value);
  if (!ok) allOk = false;
  console.log(`  ${ok ? "✓" : "✗"} ${field}: ${JSON.stringify(value)}`);
}
console.log(allOk ? "\n✅ All checks passed!" : "\n❌ Some checks failed — see above.");
