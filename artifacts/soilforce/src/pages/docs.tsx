import { Link } from "wouter";
import { Database, Cpu, Code, FileText, Usb, BookOpen, Wrench } from "lucide-react";

function DocCard({
  href,
  icon: Icon,
  title,
  description,
  tags,
}: {
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
  tags?: string[];
}) {
  return (
    <Link href={href}>
      <div className="group flex flex-col gap-3 p-5 rounded-2xl border border-border/50 bg-card/60 hover:border-primary/50 hover:bg-card transition-all cursor-pointer h-full">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          {tags && (
            <div className="flex gap-1.5">
              {tags.map((t) => (
                <span key={t} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{t}</span>
              ))}
            </div>
          )}
        </div>
        <div>
          <h2 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">{title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </div>
    </Link>
  );
}

export default function Docs() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-3">Documentation</h1>
        <p className="text-lg text-muted-foreground">
          Everything from first-time setup to advanced firmware, calibration, and programmatic data access.
        </p>
      </div>

      <div className="mb-10">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Start here</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DocCard
            href="/docs/setup"
            icon={Database}
            title="Setup Guide"
            description="Apply the database schema, enable auth, register your first station, and verify end-to-end data flow. Start here if you're new."
            tags={["step 1"]}
          />
          <DocCard
            href="/docs/firmware"
            icon={Cpu}
            title="Firmware Guide"
            description="Real, copy-paste firmware for ESP32, ESP8266, Arduino Uno WiFi Rev2, and Raspberry Pi. Includes wiring diagrams and sensor calibration."
            tags={["step 2"]}
          />
        </div>
      </div>

      <div className="mb-10">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Reference</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DocCard
            href="/docs/api"
            icon={Code}
            title="API Reference"
            description="Full reference for the ingest_reading RPC endpoint — request format, headers, all fields, error codes, rate limits."
          />
          <DocCard
            href="/docs/hardware"
            icon={Wrench}
            title="Hardware Guide"
            description="Supported boards and sensor types. Code examples for each device family. Serial bridge for no-WiFi Arduinos."
          />
          <DocCard
            href="/docs/api#schema"
            icon={FileText}
            title="Schema Overview"
            description="The readings, stations, and device_types tables. How RLS policies work. What ingest_reading does server-side."
          />
        </div>
      </div>

      <div className="mb-10">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Integration paths</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DocCard
            href="/docs/firmware#esp32"
            icon={Cpu}
            title="ESP32 / ESP8266"
            description="WiFi microcontrollers. Post directly to Supabase over HTTPS from your embedded C++ sketch."
          />
          <DocCard
            href="/docs/firmware#pi"
            icon={BookOpen}
            title="Raspberry Pi"
            description="Python on a Linux SBC. Ideal for multi-sensor arrays, camera modules, or when you need local logging."
          />
          <DocCard
            href="/docs/hardware#serial"
            icon={Usb}
            title="USB Serial Bridge"
            description="No WiFi on your Arduino? Run the serial bridge Python script on a connected PC to forward readings."
          />
        </div>
      </div>

      <div className="bg-muted/40 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-foreground mb-1">Ready to send your first reading?</h3>
          <p className="text-sm text-muted-foreground">Follow the setup guide, then flash the firmware for your board.</p>
        </div>
        <Link href="/docs/setup">
          <button className="flex-shrink-0 bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
            Start setup →
          </button>
        </Link>
      </div>
    </div>
  );
}
