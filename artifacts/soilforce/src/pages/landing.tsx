import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useSensorTypes, useDeviceTypes, useNetworkStatsExtended } from "@/hooks/use-supabase";
import { Droplets, Thermometer, Wind, Sun, Activity, Layers, Database, Code, ShieldCheck, HelpCircle, Phone, Cpu, FileText, ShoppingCart, TrendingUp } from "lucide-react";
const FALLBACK_DEVICE_TYPES = [
  { id: "esp32-devkit",       name: "ESP32 DevKit",          category: "microcontroller", connectivity: "wifi" },
  { id: "esp8266-nodemcu",    name: "ESP8266 NodeMCU",       category: "microcontroller", connectivity: "wifi" },
  { id: "arduino-uno-wifi",   name: "Arduino Uno WiFi Rev2", category: "microcontroller", connectivity: "wifi" },
  { id: "raspberry-pi",       name: "Raspberry Pi",          category: "sbc",             connectivity: "wifi" },
  { id: "lorawan-field-node", name: "LoRaWAN Field Node",    category: "microcontroller", connectivity: "lorawan" },
  { id: "soilforce-kit",      name: "SoilForce Starter Kit", category: "kit",             connectivity: "wifi" },
];

const FALLBACK_SENSOR_TYPES = [
  { id: "soil-moisture",    name: "Soil Moisture",       unit: "%",       category: "soil" },
  { id: "temperature",      name: "Air Temperature",     unit: "°C",      category: "atmosphere" },
  { id: "humidity",         name: "Air Humidity",        unit: "%",       category: "atmosphere" },
  { id: "pressure",         name: "Barometric Pressure", unit: "hPa",     category: "atmosphere" },
  { id: "rainfall",         name: "Rainfall",            unit: "mm",      category: "precipitation" },
  { id: "light",            name: "Light",               unit: "lux",     category: "radiation" },
  { id: "soil-temperature", name: "Soil Temperature",    unit: "°C",      category: "soil" },
  { id: "soil-ph",          name: "Soil pH",             unit: "pH",      category: "soil" },
  { id: "wind-speed",       name: "Wind Speed",          unit: "m/s",     category: "atmosphere" },
  { id: "uv-index",         name: "UV Index",            unit: "UV index",category: "radiation" },
];

export default function Landing() {
  const { data: sensorTypesRaw } = useSensorTypes();
  const { data: deviceTypesRaw } = useDeviceTypes();
  const sensorTypes = (sensorTypesRaw && sensorTypesRaw.length > 0) ? sensorTypesRaw : FALLBACK_SENSOR_TYPES;
  const deviceTypes = (deviceTypesRaw && deviceTypesRaw.length > 0) ? deviceTypesRaw : FALLBACK_DEVICE_TYPES;
  const { data: networkStats } = useNetworkStatsExtended();

  const getSensorIcon = (category: string) => {
    switch (category) {
      case 'soil': return <Layers className="w-6 h-6" />;
      case 'atmosphere': return <Wind className="w-6 h-6" />;
      case 'precipitation': return <Droplets className="w-6 h-6" />;
      case 'radiation': return <Sun className="w-6 h-6" />;
      default: return <Activity className="w-6 h-6" />;
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. Hero */}
      <section className="w-full min-h-[85vh] flex flex-col items-center justify-center py-24 md:py-32 px-4 relative overflow-hidden bg-gradient-to-b from-background to-secondary/10 border-b border-border/40">
        <div className="max-w-5xl mx-auto text-center z-10 space-y-8">
          <div className="inline-flex items-center rounded-full border border-border/50 bg-background/50 backdrop-blur-sm px-3 py-1 text-sm font-mono text-muted-foreground mb-4">
            <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2"></span>
            Network Status: Nominal
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-primary tracking-tight leading-[1.1] mb-6">
            Designed for <br/>
            <span className="italic opacity-90">Discovery.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-light leading-relaxed mb-12">
            Huygens SoilForce is a distributed, citizen-science network. Deploy a sensor, contribute to a public, long-term dataset, and help us understand the subtle rhythms of our environment.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link href="/signup">
              <Button size="lg" className="rounded-full px-10 py-6 text-lg font-medium shadow-md">
                Become an Observer
              </Button>
            </Link>
            <Link href="/network">
              <Button size="lg" variant="outline" className="rounded-full px-10 py-6 text-lg font-medium bg-background/50 backdrop-blur-sm border-primary/20 text-primary hover:bg-primary/5">
                Explore the Network
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Research */}
      <section className="w-full py-24 md:py-32 px-4 border-b border-border/40 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-sm font-mono tracking-widest uppercase text-muted-foreground mb-4 text-left">Scientific Enablement</h2>
              <h3 className="text-3xl md:text-5xl font-serif text-primary leading-tight">A macroscope for the Earth.</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                By blanketing diverse geographies with standardized instrumentation, we gather high-fidelity data that traditional sparse meteorological stations miss.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Micro-climates, soil moisture retention rates, and localized thermal gradients become visible, enabling researchers to build predictive models with unprecedented accuracy.
              </p>
            </div>
            <div className="relative bg-secondary/10 rounded-3xl border border-border/50 p-8 flex flex-col gap-4">
              {[
                { label: "Soil Moisture", value: "42.5%", trend: "▲ 3.1%" },
                { label: "Air Temperature", value: "21.1°C", trend: "▼ 0.4°C" },
                { label: "Barometric Pressure", value: "1013 hPa", trend: "stable" },
                { label: "Rainfall (24h)", value: "3.2 mm", trend: "▲ 1.8mm" },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0">
                  <span className="text-sm text-muted-foreground font-mono">{row.label}</span>
                  <div className="flex items-center gap-4">
                    <span className="font-medium text-foreground tabular-nums">{row.value}</span>
                    <span className="text-xs text-muted-foreground/60 w-16 text-right">{row.trend}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Data We Collect */}
      <section className="w-full py-24 md:py-32 px-4 bg-secondary/5 border-b border-border/40">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <h2 className="text-sm font-mono tracking-widest uppercase text-muted-foreground mb-4">Telemetry</h2>
            <h3 className="text-3xl md:text-5xl font-serif text-primary leading-tight">The parameters we measure.</h3>
            <p className="mt-6 text-xl text-muted-foreground max-w-2xl font-light">
              Our schema accommodates a wide spectrum of environmental inputs, continuously expanding as new instrumentation is certified.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sensorTypes?.map(sensor => (
              <div key={sensor.id} className="p-6 bg-background rounded-2xl border border-border/50 shadow-sm flex items-start gap-4 transition-all hover:-translate-y-1 hover:shadow-md">
                <div className="p-3 bg-secondary/20 rounded-xl text-primary">
                  {getSensorIcon(sensor.category)}
                </div>
                <div>
                  <h4 className="font-medium text-lg text-primary">{sensor.name}</h4>
                  <p className="text-sm font-mono text-muted-foreground mt-1 mb-2">Unit: {sensor.unit}</p>
                  <p className="text-sm text-muted-foreground">Standardized telemetry via continuous ingestion.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why You Should Register */}
      <section className="w-full py-24 md:py-32 px-4 bg-background border-b border-border/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-sm font-mono tracking-widest uppercase text-muted-foreground mb-4">Participation</h2>
            <h3 className="text-3xl md:text-5xl font-serif text-primary leading-tight">Built for every scale.</h3>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-6">
              <div className="h-12 w-12 rounded-full border border-border flex items-center justify-center text-primary mb-6">
                <span className="font-serif italic text-xl">I</span>
              </div>
              <h4 className="text-2xl font-serif text-primary">Individual</h4>
              <p className="text-muted-foreground leading-relaxed">
                Deploy a station in your backyard. Monitor your local conditions via the dashboard, and contribute your data to the global network to aid scientific discovery.
              </p>
            </div>
            <div className="space-y-6">
              <div className="h-12 w-12 rounded-full border border-border flex items-center justify-center text-primary mb-6">
                <span className="font-serif italic text-xl">II</span>
              </div>
              <h4 className="text-2xl font-serif text-primary">Institution</h4>
              <p className="text-muted-foreground leading-relaxed">
                Schools, universities, and non-profits can manage fleets of stations. Group data logically, manage access, and use the platform for educational purposes.
              </p>
            </div>
            <div className="space-y-6">
              <div className="h-12 w-12 rounded-full border border-border flex items-center justify-center text-primary mb-6">
                <span className="font-serif italic text-xl">III</span>
              </div>
              <h4 className="text-2xl font-serif text-primary">Researcher</h4>
              <p className="text-muted-foreground leading-relaxed">
                Access the aggregated, anonymized dataset. Query massive volumes of longitudinal data via our API to train models and conduct ecological studies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Access Data */}
      <section className="w-full py-24 md:py-32 px-4 bg-primary text-primary-foreground border-b border-border/40 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none" />
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center z-10 relative">
          <div>
            <h2 className="text-sm font-mono tracking-widest uppercase text-primary-foreground/60 mb-4">Open Access</h2>
            <h3 className="text-3xl md:text-5xl font-serif leading-tight mb-6">Data is a public good.</h3>
            <p className="text-xl text-primary-foreground/80 font-light mb-8 leading-relaxed">
              We believe environmental data should be accessible to everyone. Browse the public network map to see live conditions, or use the Data Explorer to extract historical telemetry.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/network">
                <Button variant="outline" size="lg" className="rounded-full bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  <Activity className="w-4 h-4 mr-2" />
                  Network Map
                </Button>
              </Link>
              <Link href="/data">
                <Button variant="outline" size="lg" className="rounded-full bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  <Database className="w-4 h-4 mr-2" />
                  Data Explorer
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative h-64 md:h-96 rounded-2xl border border-primary-foreground/20 bg-background/5 overflow-hidden backdrop-blur-md flex items-center justify-center">
             <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-foreground/10 via-transparent to-transparent"></div>
             <Database className="w-24 h-24 text-primary-foreground/30" />
          </div>
        </div>
      </section>

      {/* 6. Docs, Guides & Manuals */}
      <section className="w-full py-24 px-4 bg-background border-b border-border/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div>
              <h2 className="text-sm font-mono tracking-widest uppercase text-muted-foreground mb-4">Documentation</h2>
              <h3 className="text-3xl md:text-5xl font-serif text-primary leading-tight">Manuals & Specifications</h3>
            </div>
            <Link href="/docs">
              <Button variant="link" className="text-primary hover:text-primary/80 font-mono text-sm px-0">
                View All Documentation &rarr;
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <Link href="/docs">
              <div className="p-8 rounded-2xl border border-border/60 hover:border-primary/30 transition-colors bg-secondary/5 group h-full cursor-pointer">
                <FileText className="w-8 h-8 text-primary mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-2xl font-serif text-primary mb-3">API & Software Docs</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Integration guides, endpoint references, and client libraries for interfacing with the Huygens SoilForce backend.
                </p>
              </div>
            </Link>
            <Link href="/docs/hardware">
              <div className="p-8 rounded-2xl border border-border/60 hover:border-primary/30 transition-colors bg-secondary/5 group h-full cursor-pointer">
                <Cpu className="w-8 h-8 text-primary mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-2xl font-serif text-primary mb-3">Hardware & Build Guides</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Schematics, firmware compilation instructions, and assembly manuals for building compatible sensor stations.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Hardware / Backend Engine */}
      <section className="w-full py-24 md:py-32 px-4 bg-secondary/5 border-b border-border/40">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="p-6 bg-[#1E1E1E] rounded-xl border border-[#333] shadow-2xl font-mono text-sm text-[#D4D4D4] overflow-hidden">
              <div className="flex gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56]"></div>
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E]"></div>
                <div className="w-3 h-3 rounded-full bg-[#27C93F]"></div>
              </div>
              <pre className="whitespace-pre-wrap">
<span className="text-[#569CD6]">POST</span> /rest/v1/rpc/ingest_reading HTTP/1.1
<span className="text-[#9CDCFE]">Host</span>: <span className="text-[#CE9178]">api.soilforce.net</span>
<span className="text-[#9CDCFE]">Content-Type</span>: <span className="text-[#CE9178]">application/json</span>

{`{
  `}
<span className="text-[#9CDCFE]">"p_ingest_token"</span>: <span className="text-[#CE9178]">"uuid-..."</span>,
<span className="text-[#9CDCFE]">"p_soil_moisture"</span>: <span className="text-[#B5CEA8]">42.5</span>,
<span className="text-[#9CDCFE]">"p_temperature"</span>: <span className="text-[#B5CEA8]">21.1</span>
{`}`}
              </pre>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-sm font-mono tracking-widest uppercase text-muted-foreground mb-4">Architecture</h2>
            <h3 className="text-3xl md:text-5xl font-serif text-primary leading-tight mb-6">A robust ingestion engine.</h3>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              We've engineered an edge-to-cloud pipeline optimized for embedded systems. Microcontrollers authenticate statelessly via discrete ingest tokens, posting telemetry directly to our high-throughput RPC endpoints.
            </p>
            <h4 className="font-medium text-foreground mb-4 font-mono text-sm uppercase tracking-wide">Supported Architectures</h4>
            <div className="flex flex-wrap gap-3">
              {deviceTypes?.map(dt => (
                <div key={dt.id} className="px-3 py-1 rounded-full border border-border bg-background text-sm text-muted-foreground">
                  {dt.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Research & AI */}
      <section className="w-full py-24 md:py-32 px-4 bg-background border-b border-border/40 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <Code className="w-12 h-12 text-primary mx-auto opacity-80" />
          <h2 className="text-3xl md:text-5xl font-serif text-primary leading-tight">Training the models of tomorrow.</h2>
          <p className="text-xl text-muted-foreground font-light leading-relaxed">
            By analyzing massive, continuous datasets across geographies, we train machine learning models to detect subtle environmental shifts before they cascade.
          </p>
          <div className="inline-flex items-center justify-center p-4 bg-secondary/10 rounded-lg text-sm text-secondary-foreground border border-secondary/20 max-w-2xl">
            <ShieldCheck className="w-5 h-5 mr-3 shrink-0" />
            <p className="text-left">
              <strong>Data Privacy:</strong> All telemetry utilized for ML training is strictly anonymized. Precision geolocation is generalized, and station metadata is scrubbed. Opt-in at registration.
            </p>
          </div>
        </div>
      </section>

      {/* 9, 10, 11, 12, 13 - Grid of Links */}
      <section className="w-full py-24 px-4 bg-secondary/5">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          <Link href="/store">
            <div className="p-8 rounded-2xl bg-background border border-border/60 hover:border-primary/30 transition-colors h-full flex flex-col justify-between group cursor-pointer shadow-sm hover:shadow-md">
              <div>
                <ShoppingCart className="w-8 h-8 text-primary mb-6" />
                <h4 className="text-xl font-serif text-primary mb-3">Hardware Store</h4>
                <p className="text-muted-foreground mb-6">Order pre-assembled kits, raw components, or replacement parts directly from our inventory.</p>
              </div>
              <span className="text-sm font-mono text-primary group-hover:underline">Shop Now &rarr;</span>
            </div>
          </Link>

          <Link href="/investors">
            <div className="p-8 rounded-2xl bg-background border border-border/60 hover:border-primary/30 transition-colors h-full flex flex-col justify-between group cursor-pointer shadow-sm hover:shadow-md">
              <div>
                <TrendingUp className="w-8 h-8 text-primary mb-6" />
                <h4 className="text-xl font-serif text-primary mb-3">Investors</h4>
                <p className="text-muted-foreground mb-6">Review our mission, traction, and strategic roadmap. Join us in scaling the network.</p>
              </div>
              <span className="text-sm font-mono text-primary group-hover:underline">Investor Relations &rarr;</span>
            </div>
          </Link>

          <Link href="/support">
            <div className="p-8 rounded-2xl bg-background border border-border/60 hover:border-primary/30 transition-colors h-full flex flex-col justify-between group cursor-pointer shadow-sm hover:shadow-md">
              <div>
                <HelpCircle className="w-8 h-8 text-primary mb-6" />
                <h4 className="text-xl font-serif text-primary mb-3">Support</h4>
                <p className="text-muted-foreground mb-6">Having trouble with your station? Check our FAQs or submit a ticket to the engineering team.</p>
              </div>
              <span className="text-sm font-mono text-primary group-hover:underline">Get Help &rarr;</span>
            </div>
          </Link>

          <Link href="/contact">
            <div className="p-8 rounded-2xl bg-background border border-border/60 hover:border-primary/30 transition-colors h-full flex flex-col justify-between group cursor-pointer shadow-sm hover:shadow-md">
              <div>
                <Phone className="w-8 h-8 text-primary mb-6" />
                <h4 className="text-xl font-serif text-primary mb-3">Contact Us</h4>
                <p className="text-muted-foreground mb-6">For press, partnerships, or general inquiries, reach out to our headquarters.</p>
              </div>
              <span className="text-sm font-mono text-primary group-hover:underline">Contact &rarr;</span>
            </div>
          </Link>

        </div>
      </section>

    </div>
  );
}
