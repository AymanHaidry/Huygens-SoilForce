import { useState } from "react";
import { ClipboardCopy, CheckCircle } from "lucide-react";

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL as string ?? "https://YOUR-REF.supabase.co";
const ANON_KEY      = import.meta.env.VITE_SUPABASE_ANON_KEY as string ?? "YOUR_ANON_KEY";
const INGEST_RPC    = `${SUPABASE_URL}/rest/v1/rpc/ingest_reading`;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
    >
      {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function CodeBlock({ code, lang = "json" }: { code: string; lang?: string }) {
  return (
    <div className="rounded-xl overflow-hidden border border-border/20 my-4">
      <div className="bg-[#2d2d2d] px-4 py-2 flex items-center justify-between">
        <span className="text-xs text-gray-400 font-mono">{lang}</span>
        <CopyButton text={code} />
      </div>
      <pre className="bg-[#1e1e1e] p-5 overflow-x-auto text-sm text-gray-300 font-mono leading-relaxed whitespace-pre">{code}</pre>
    </div>
  );
}

function FieldRow({ name, type, required, desc }: { name: string; type: string; required?: boolean; desc: string }) {
  return (
    <tr className="border-b border-border/30">
      <td className="py-2.5 pr-4 font-mono text-sm text-foreground align-top">{name}</td>
      <td className="py-2.5 pr-4 text-xs text-muted-foreground font-mono align-top">{type}</td>
      <td className="py-2.5 pr-4 align-top">
        {required
          ? <span className="text-xs bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">required</span>
          : <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">optional</span>}
      </td>
      <td className="py-2.5 text-sm text-muted-foreground align-top">{desc}</td>
    </tr>
  );
}

export default function DocsApi() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-12">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-3">API Reference</h1>
        <p className="text-lg text-muted-foreground">
          The SoilForce ingest API is a single Postgres RPC exposed over HTTPS via Supabase PostgREST.
          No OAuth, no custom server — just an HTTPS POST from any device that can make HTTP requests.
        </p>
      </div>

      <section className="mb-14" id="ingest">
        <h2 className="text-2xl font-serif text-foreground mb-1">POST /rest/v1/rpc/ingest_reading</h2>
        <p className="text-muted-foreground mb-4">
          Append one sensor reading to the database and flip the station status to <code className="text-xs bg-muted px-1 rounded font-mono">active</code>.
          Authentication uses the <strong>station's ingest token</strong> embedded in the request body — no user session required.
        </p>

        <div className="font-mono text-sm bg-[#1e1e1e] text-gray-300 rounded-xl px-5 py-3 mb-5 overflow-x-auto flex items-start gap-3">
          <span className="text-blue-400 flex-shrink-0">POST</span>
          <span className="break-all">{INGEST_RPC}</span>
        </div>

        <h3 className="font-semibold text-foreground mb-3 mt-6">Required headers</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="border-b border-border/50">
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Header</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Value</th>
            </tr></thead>
            <tbody>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">apikey</td><td className="py-2.5 font-mono text-sm text-muted-foreground">Your Supabase anon/public key</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">Authorization</td><td className="py-2.5 font-mono text-sm text-muted-foreground"><code className="text-xs">Bearer &lt;anon_key&gt;</code></td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">Content-Type</td><td className="py-2.5 font-mono text-sm text-muted-foreground"><code className="text-xs">application/json</code></td></tr>
            </tbody>
          </table>
        </div>

        <h3 className="font-semibold text-foreground mb-3 mt-6">Request body (JSON)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="border-b border-border/50">
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Field</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Type</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4"></th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</th>
            </tr></thead>
            <tbody>
              <FieldRow name="p_ingest_token"   type="uuid"    required desc="Station's ingest token — obtained from the Stations page after registering a station." />
              <FieldRow name="p_soil_moisture"  type="numeric"         desc="Volumetric soil moisture content (%). Capacitive sensors typically output 0–100." />
              <FieldRow name="p_temperature"    type="numeric"         desc="Air temperature in °C. DHT22, BME280, SHT31 all work well." />
              <FieldRow name="p_humidity"       type="numeric"         desc="Relative humidity in %. Range 0–100." />
              <FieldRow name="p_pressure"       type="numeric"         desc="Barometric pressure in hPa (hectopascals). BME280 / BMP390." />
              <FieldRow name="p_rainfall"       type="numeric"         desc="Accumulated rainfall in mm since last reading (tipping bucket rain gauge)." />
              <FieldRow name="p_light"          type="numeric"         desc="Light intensity in lux. TSL2591 / BH1750." />
              <FieldRow name="p_battery_voltage" type="numeric"        desc="Battery voltage in V. Useful for solar-powered remote stations." />
            </tbody>
          </table>
        </div>

        <h3 className="font-semibold text-foreground mb-3 mt-6">Minimal example</h3>
        <CodeBlock lang="json — request body" code={JSON.stringify({
          p_ingest_token: "550e8400-e29b-41d4-a716-446655440000",
          p_soil_moisture: 42.5,
          p_temperature: 21.3,
          p_humidity: 58.1,
        }, null, 2)} />

        <h3 className="font-semibold text-foreground mb-3 mt-6">Success response — 200 OK</h3>
        <p className="text-sm text-muted-foreground mb-2">Returns the created reading row:</p>
        <CodeBlock lang="json — 200 response" code={JSON.stringify({
          id: "a1b2c3d4-...",
          station_id: "e5f6a7b8-...",
          recorded_at: "2026-07-11T14:30:00Z",
          soil_moisture: 42.5,
          temperature: 21.3,
          humidity: 58.1,
          pressure: null,
          rainfall: null,
          light: null,
          battery_voltage: null,
          created_at: "2026-07-11T14:30:00Z",
        }, null, 2)} />

        <h3 className="font-semibold text-foreground mb-3 mt-6">Error responses</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="border-b border-border/50">
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Status</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Code</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Meaning</th>
            </tr></thead>
            <tbody>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">400</td><td className="py-2.5 pr-4 font-mono text-sm text-muted-foreground">P0001</td><td className="py-2.5 text-sm text-muted-foreground">Invalid ingest token — token doesn't match any station.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">401</td><td className="py-2.5 pr-4 font-mono text-sm text-muted-foreground">—</td><td className="py-2.5 text-sm text-muted-foreground">Missing or invalid <code className="text-xs font-mono">apikey</code> header.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">404</td><td className="py-2.5 pr-4 font-mono text-sm text-muted-foreground">PGRST205</td><td className="py-2.5 text-sm text-muted-foreground">Schema not applied — run <code className="text-xs font-mono">schema.sql</code> in Supabase SQL Editor first.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 font-mono text-sm">429</td><td className="py-2.5 pr-4 font-mono text-sm text-muted-foreground">—</td><td className="py-2.5 text-sm text-muted-foreground">Rate limit (Supabase free tier: ~100 req/s project-wide).</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-14" id="data">
        <h2 className="text-2xl font-serif text-foreground mb-4">Reading data (authenticated users)</h2>
        <p className="text-muted-foreground mb-4">
          All data queries require a valid Supabase Auth session (JWT in the <code className="text-xs bg-muted px-1 rounded font-mono">Authorization</code> header).
          Use <code className="text-xs bg-muted px-1 rounded font-mono">@supabase/supabase-js</code> in your frontend — it handles session tokens automatically.
        </p>

        <h3 className="font-semibold text-foreground mb-2 mt-5">Fetch recent readings for a station</h3>
        <CodeBlock lang="typescript — supabase-js" code={[
          "const { data, error } = await supabase",
          "  .from('readings')",
          "  .select('recorded_at, soil_moisture, temperature, humidity, pressure, light')",
          "  .eq('station_id', stationId)",
          "  .order('recorded_at', { ascending: false })",
          "  .limit(100);",
        ].join("\n")} />

        <h3 className="font-semibold text-foreground mb-2 mt-5">Fetch all active stations (network map)</h3>
        <CodeBlock lang="typescript — supabase-js" code={[
          "const { data, error } = await supabase",
          "  .from('stations')",
          "  .select('id, name, latitude, longitude, status, created_at')",
          "  .eq('status', 'active')",
          "  .not('latitude', 'is', null)",
          "  .not('longitude', 'is', null);",
        ].join("\n")} />

        <h3 className="font-semibold text-foreground mb-2 mt-5">Fetch all via REST (for external scripts)</h3>
        <CodeBlock lang="bash — requires active session JWT" code={[
          `curl "${SUPABASE_URL}/rest/v1/readings" \\`,
          `  -H "apikey: ${ANON_KEY.slice(0, 15)}...YOUR_ANON_KEY" \\`,
          `  -H "Authorization: Bearer YOUR_SESSION_JWT" \\`,
          `  -G --data-urlencode "order=recorded_at.desc" \\`,
          `  --data-urlencode "limit=50"`,
        ].join("\n")} />
      </section>

      <section className="mb-14" id="rate-limits">
        <h2 className="text-2xl font-serif text-foreground mb-4">Rate limits &amp; recommendations</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead><tr className="border-b border-border/50">
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider pr-4">Consideration</th>
              <th className="pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Recommendation</th>
            </tr></thead>
            <tbody>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 text-sm font-medium">Posting frequency</td><td className="py-2.5 text-sm text-muted-foreground">Once per minute is ideal for most environmental monitoring. Posting faster increases database size and Supabase egress costs without adding scientific value.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 text-sm font-medium">Retry on failure</td><td className="py-2.5 text-sm text-muted-foreground">If a POST fails (network dropout, 5xx), buffer the reading locally (EEPROM or SD card) and retry on the next cycle. Don't lose data to transient errors.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 text-sm font-medium">Supabase free tier</td><td className="py-2.5 text-sm text-muted-foreground">500 MB DB storage, 2 GB egress/month. A station posting every 60s generates ~50 MB/year — 10 stations fit comfortably.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 text-sm font-medium">Sensor averaging</td><td className="py-2.5 text-sm text-muted-foreground">Average 5–10 consecutive ADC reads before computing moisture percentage to smooth capacitive sensor noise.</td></tr>
              <tr className="border-b border-border/30"><td className="py-2.5 pr-4 text-sm font-medium">Partial readings OK</td><td className="py-2.5 text-sm text-muted-foreground">You don't need all fields. A station with only a moisture sensor should omit temperature/humidity rather than send null — <code className="text-xs font-mono">ingest_reading</code> accepts any subset.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="schema" className="mb-4">
        <h2 className="text-2xl font-serif text-foreground mb-4">Schema overview</h2>
        <p className="text-muted-foreground mb-4">Full source: <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">artifacts/soilforce/supabase/schema.sql</code></p>
        <CodeBlock lang="sql — key tables" code={[
          "-- stations: one row per physical device",
          "-- ingest_token  uuid  — secret your firmware uses",
          "-- status        text  — 'active' | 'offline' | 'maintenance'",
          "",
          "-- readings: one row per measurement",
          "-- station_id       uuid  FK → stations",
          "-- recorded_at      timestamptz",
          "-- soil_moisture    numeric   %",
          "-- temperature      numeric   °C",
          "-- humidity         numeric   %",
          "-- pressure         numeric   hPa",
          "-- rainfall         numeric   mm",
          "-- light            numeric   lux",
          "-- battery_voltage  numeric   V",
          "",
          "-- ingest_reading(p_ingest_token, p_soil_moisture?, …)",
          "--   SECURITY DEFINER — callable by anon role",
          "--   Validates token, inserts reading, sets station.status = 'active'",
        ].join("\n")} />
      </section>
    </div>
  );
}
