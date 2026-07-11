import { useState } from "react";
import { Link } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { CheckCircle, XCircle, Loader2, ExternalLink, Database, Wifi, Cpu, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const PROJECT_REF = SUPABASE_URL?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] ?? "";
const SQL_EDITOR_URL = `https://supabase.com/dashboard/project/${PROJECT_REF}/sql/new`;

type CheckResult = "idle" | "checking" | "ok" | "missing";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-6">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">{n}</div>
      <div className="flex-1 pb-10 border-b border-border/30 last:border-0 last:pb-0">
        <h3 className="text-lg font-semibold text-foreground mb-3">{title}</h3>
        {children}
      </div>
    </div>
  );
}

export default function DocsSetup() {
  const [schemaStatus, setSchemaStatus] = useState<CheckResult>("idle");

  async function checkSchema() {
    setSchemaStatus("checking");
    try {
      const { error } = await supabase.from("device_types").select("id").limit(1);
      if (error && (error.code === "PGRST205" || error.message?.includes("schema cache"))) {
        setSchemaStatus("missing");
      } else {
        setSchemaStatus("ok");
      }
    } catch {
      setSchemaStatus("missing");
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <Database className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-serif text-primary tracking-tight">Setup Guide</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Get your station sending real data in minutes.
        </p>
      </div>

      <div className="space-y-0">
        <Step n={1} title="Register your first station">
          <p className="text-muted-foreground mb-3">
            Sign up and create a station to get your <strong>ingest token</strong>.
          </p>
          <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside mb-4">
            <li><Link href="/signup" className="text-primary underline underline-offset-2">Sign up</Link> for an account</li>
            <li>Go to <Link href="/stations" className="text-primary underline underline-offset-2">Stations</Link> → Register Station</li>
            <li>Choose your board (ESP32, Arduino, etc.) and sensors</li>
            <li>Copy the <strong>ingest token</strong> shown after creation — it's the credential your hardware uses to push readings</li>
          </ol>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
            <strong>Keep it safe.</strong> Your ingest token is the only credential your hardware needs to post data. Don't commit it to public code.
          </div>
        </Step>

        <Step n={2} title="Flash firmware and start sending data">
          <p className="text-muted-foreground mb-3">
            Choose your hardware path:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <Link href="/docs/firmware">
              <div className="border border-border/50 rounded-xl p-4 hover:border-primary/60 transition-colors cursor-pointer">
                <Cpu className="w-5 h-5 text-primary mb-2" />
                <div className="font-medium text-sm">WiFi firmware</div>
                <div className="text-xs text-muted-foreground mt-1">ESP32 / ESP8266 / Arduino Uno WiFi</div>
              </div>
            </Link>
            <Link href="/docs/firmware#pi">
              <div className="border border-border/50 rounded-xl p-4 hover:border-primary/60 transition-colors cursor-pointer">
                <FlaskConical className="w-5 h-5 text-primary mb-2" />
                <div className="font-medium text-sm">Raspberry Pi</div>
                <div className="text-xs text-muted-foreground mt-1">Python on Linux SBC</div>
              </div>
            </Link>
            <Link href="/docs/hardware#serial">
              <div className="border border-border/50 rounded-xl p-4 hover:border-primary/60 transition-colors cursor-pointer">
                <Wifi className="w-5 h-5 text-primary mb-2" />
                <div className="font-medium text-sm">USB Serial bridge</div>
                <div className="text-xs text-muted-foreground mt-1">No-WiFi Arduino via PC</div>
              </div>
            </Link>
          </div>
          {PROJECT_REF && (
            <p className="text-sm text-muted-foreground">
              Your Supabase endpoint: <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{SUPABASE_URL}</code>
            </p>
          )}
        </Step>

        <Step n={3} title="Verify data is arriving">
          <p className="text-muted-foreground mb-3">
            After your device posts its first reading, within seconds you should see:
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside mb-4">
            <li>Station status flips from <span className="font-mono text-xs bg-muted px-1 rounded">offline</span> → <span className="font-mono text-xs bg-green-100 text-green-800 px-1 rounded">active</span></li>
            <li>Latest readings appear on the Station detail page</li>
            <li>Charts update on your Dashboard</li>
            <li>The station appears on the Network Map</li>
          </ul>
          <div className="bg-muted/40 rounded-lg px-4 py-3 text-sm text-muted-foreground mb-4">
            <strong className="text-foreground">Schema not applied yet?</strong>{" "}
            {PROJECT_REF ? (
              <span>Open the <a href={SQL_EDITOR_URL} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2 inline-flex items-center gap-1">Supabase SQL Editor <ExternalLink className="w-3 h-3" /></a>, paste the contents of <code className="text-xs bg-muted px-1 rounded font-mono">artifacts/soilforce/supabase/schema.sql</code>, and click Run.</span>
            ) : (
              <span>Paste <code className="text-xs bg-muted px-1 rounded font-mono">artifacts/soilforce/supabase/schema.sql</code> into your Supabase SQL Editor and click Run.</span>
            )}
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Button variant="outline" onClick={checkSchema} disabled={schemaStatus === "checking"} className="gap-2">
              {schemaStatus === "checking" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              Check Schema
            </Button>
            {schemaStatus === "ok" && (
              <span className="flex items-center gap-1.5 text-sm text-green-700 font-medium">
                <CheckCircle className="w-4 h-4" /> Schema applied — tables exist
              </span>
            )}
            {schemaStatus === "missing" && (
              <span className="flex items-center gap-1.5 text-sm text-red-600 font-medium">
                <XCircle className="w-4 h-4" /> Tables not found — run schema.sql first
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Link href="/dashboard">
              <Button size="sm" variant="outline">Open Dashboard</Button>
            </Link>
            <Link href="/docs/api">
              <Button size="sm" variant="outline">API Reference</Button>
            </Link>
          </div>
        </Step>
      </div>
    </div>
  );
}
