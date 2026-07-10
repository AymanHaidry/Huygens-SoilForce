import { useDeviceTypes } from "@/hooks/use-supabase";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Terminal } from "lucide-react";

export default function DocsHardware() {
  const { data: deviceTypes, isLoading } = useDeviceTypes();

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-12">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-4">Hardware Guide</h1>
        <p className="text-lg text-muted-foreground">
          Supported microcontrollers and how to push data to SoilForce.
        </p>
      </div>

      <div className="space-y-12">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))
        ) : (
          deviceTypes?.map((device) => (
            <div key={device.id} className="space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-serif text-foreground flex items-center gap-3">
                    {device.name}
                  </h2>
                  <p className="text-muted-foreground mt-1">{device.description}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="capitalize">{device.category}</Badge>
                  <Badge variant="outline" className="capitalize">{device.connectivity}</Badge>
                </div>
              </div>

              <Card className="bg-[#1e1e1e] border-border/20 shadow-none text-gray-300 font-mono text-sm overflow-hidden">
                <CardHeader className="bg-[#2d2d2d] py-2 px-4 border-b border-border/10">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-400 text-xs font-sans">cURL Example</span>
                  </div>
                </CardHeader>
                <CardContent className="p-4 overflow-x-auto">
                  <pre>{[
  'curl -X POST \\',
  '  ${SUPABASE_URL}/rest/v1/rpc/ingest_reading \\',
  '  -H "apikey: <SUPABASE_ANON_KEY>" \\',
  '  -H "Content-Type: application/json" \\',
  "  -d '{",
  '    "p_ingest_token": "<STATION_INGEST_TOKEN>",',
  '    "p_soil_moisture": 41.2,',
  '    "p_temperature": 22.5',
  "  }'",
].join('\n')}</pre>
                </CardContent>
              </Card>

              {device.category === 'microcontroller' && (
                <Card className="bg-[#1e1e1e] border-border/20 shadow-none text-gray-300 font-mono text-sm overflow-hidden">
                  <CardHeader className="bg-[#2d2d2d] py-2 px-4 border-b border-border/10">
                    <div className="flex items-center gap-2">
                      <CodeIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-400 text-xs font-sans">C++ / Arduino IDE snippet</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 overflow-x-auto">
                    <pre>{[
  '#include <HTTPClient.h>',
  '',
  'void sendReading() {',
  '  HTTPClient http;',
  '',
  '  String url = String(SUPABASE_URL) + "/rest/v1/rpc/ingest_reading";',
  '  http.begin(url);',
  '',
  '  http.addHeader("apikey", SUPABASE_ANON_KEY);',
  '  http.addHeader("Content-Type", "application/json");',
  '',
  '  String payload = "{\\"p_ingest_token\\":\\"" + String(STATION_INGEST_TOKEN) + "\\", \\"p_soil_moisture\\": " + String(currentMoisture) + "}";',
  '',
  '  int httpResponseCode = http.POST(payload);',
  '  http.end();',
  '}',
].join('\n')}</pre>
                  </CardContent>
                </Card>
              )}
              
              <div className="h-px bg-border/40 w-full" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CodeIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}