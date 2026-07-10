import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BookOpen, Cpu, Code, FileText, Activity } from "lucide-react";

export default function Docs() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-4">Documentation</h1>
        <p className="text-lg text-muted-foreground">
          Everything you need to build, connect, and calibrate your SoilForce stations, and how to access the network's data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/docs/hardware">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full bg-card/50 backdrop-blur border-border/40 shadow-sm group">
            <CardHeader>
              <Cpu className="w-8 h-8 text-secondary mb-2 group-hover:text-primary transition-colors" />
              <CardTitle className="font-serif text-xl">Hardware & Wiring Guides</CardTitle>
              <CardDescription>
                Detailed pinouts and assembly instructions for supported microcontrollers and SBCs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Learn how to wire ESP32, ESP8266, Arduino, and Raspberry Pi boards to our supported sensor arrays safely and reliably.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full bg-card/50 backdrop-blur border-border/40 shadow-sm group">
          <CardHeader>
            <Code className="w-8 h-8 text-secondary mb-2 group-hover:text-primary transition-colors" />
            <CardTitle className="font-serif text-xl">Firmware & Ingest API</CardTitle>
            <CardDescription>
              Write firmware that talks to the SoilForce ingest endpoints.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Reference for the REST RPC endpoint, payload schemas, rate limits, and example C++ / Python HTTP client snippets.
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full bg-card/50 backdrop-blur border-border/40 shadow-sm group">
          <CardHeader>
            <Activity className="w-8 h-8 text-secondary mb-2 group-hover:text-primary transition-colors" />
            <CardTitle className="font-serif text-xl">Calibration Guides</CardTitle>
            <CardDescription>
              Ensure your sensors provide scientific-grade data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Step-by-step procedures for standardizing capacitive soil moisture probes and baseline atmospheric pressure readings.
            </p>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full bg-card/50 backdrop-blur border-border/40 shadow-sm group">
          <CardHeader>
            <FileText className="w-8 h-8 text-secondary mb-2 group-hover:text-primary transition-colors" />
            <CardTitle className="font-serif text-xl">Data Access API</CardTitle>
            <CardDescription>
              Query the network programmatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              How to use our Supabase-backed public APIs to pull historical and real-time station data into your own applications.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
