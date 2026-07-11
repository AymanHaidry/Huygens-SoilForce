import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUserStations, useCreateStation, useDeviceTypes, useSensorTypes, useCreateStationSensors, Station } from "@/hooks/use-supabase";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CopyIcon, CheckIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const FALLBACK_DEVICE_TYPES = [
  { id: "esp32-devkit",        name: "ESP32 DevKit",           category: "microcontroller", connectivity: "wifi" },
  { id: "esp8266-nodemcu",     name: "ESP8266 NodeMCU",        category: "microcontroller", connectivity: "wifi" },
  { id: "arduino-uno-wifi",    name: "Arduino Uno WiFi Rev2",  category: "microcontroller", connectivity: "wifi" },
  { id: "raspberry-pi",        name: "Raspberry Pi",           category: "sbc",             connectivity: "wifi" },
  { id: "lorawan-field-node",  name: "LoRaWAN Field Node",     category: "microcontroller", connectivity: "lorawan" },
  { id: "soilforce-kit",       name: "SoilForce Starter Kit",  category: "kit",             connectivity: "wifi" },
];

const FALLBACK_SENSOR_TYPES = [
  { id: "soil-moisture",    name: "Soil Moisture",       unit: "%",          category: "soil" },
  { id: "temperature",      name: "Air Temperature",     unit: "°C",         category: "atmosphere" },
  { id: "humidity",         name: "Air Humidity",        unit: "%",          category: "atmosphere" },
  { id: "pressure",         name: "Barometric Pressure", unit: "hPa",        category: "atmosphere" },
  { id: "rainfall",         name: "Rainfall",            unit: "mm",         category: "precipitation" },
  { id: "light",            name: "Light",               unit: "lux",        category: "radiation" },
  { id: "soil-temperature", name: "Soil Temperature",    unit: "°C",         category: "soil" },
  { id: "soil-ph",          name: "Soil pH",             unit: "pH",         category: "soil" },
  { id: "wind-speed",       name: "Wind Speed",          unit: "m/s",        category: "atmosphere" },
  { id: "uv-index",         name: "UV Index",            unit: "UV index",   category: "radiation" },
];

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string ?? "";

export default function Stations() {
  const { user } = useAuth();
  const { data: stations, isLoading } = useUserStations(user?.id);
  const { data: deviceTypesRaw } = useDeviceTypes();
  const { data: sensorTypesRaw } = useSensorTypes();

  const deviceTypes = (deviceTypesRaw && deviceTypesRaw.length > 0) ? deviceTypesRaw : FALLBACK_DEVICE_TYPES;
  const sensorTypes  = (sensorTypesRaw  && sensorTypesRaw.length  > 0) ? sensorTypesRaw  : FALLBACK_SENSOR_TYPES;

  const createStation = useCreateStation();
  const createStationSensors = useCreateStationSensors();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [type, setType] = useState<"diy" | "kit">("diy");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [deviceTypeId, setDeviceTypeId] = useState("");
  const [selectedSensors, setSelectedSensors] = useState<string[]>([]);
  const [createdStation, setCreatedStation] = useState<Station | null>(null);
  const [copied, setCopied] = useState(false);

  const resetForm = () => {
    setStep(1);
    setName("");
    setLat("");
    setLng("");
    setDeviceTypeId("");
    setSelectedSensors([]);
    setCreatedStation(null);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) resetForm();
    setOpen(newOpen);
  };

  const handleCreate = async () => {
    if (!user) return;
    try {
      const station = await createStation.mutateAsync({
        name,
        station_type: type,
        latitude: lat ? parseFloat(lat) : null,
        longitude: lng ? parseFloat(lng) : null,
        owner_id: user.id,
        institution_id: null,
        device_type_id: deviceTypeId || null,
      });

      if (station && selectedSensors.length > 0) {
        await createStationSensors.mutateAsync({
          stationId: station.id,
          sensorTypeIds: selectedSensors,
        });
      }

      setCreatedStation(station);
      setStep(4);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleSensor = (id: string) => {
    setSelectedSensors(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const copyToken = () => {
    if (createdStation) {
      navigator.clipboard.writeText(createdStation.ingest_token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-serif text-primary mb-2">Instruments</h1>
          <p className="text-muted-foreground font-light">Manage your deployed sensor stations.</p>
        </div>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="rounded-full px-6">Register Station</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                {step === 4 ? "Station Registered" : `Register Instrument (Step ${step} of 3)`}
              </DialogTitle>
              <DialogDescription>
                {step === 1 && "Basic information and location."}
                {step === 2 && "Select the hardware platform."}
                {step === 3 && "Select the attached sensors."}
                {step === 4 && "Configure your device to start transmitting."}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4">
              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Station Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. South Garden Sensor" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Build Type</Label>
                    <Select value={type} onValueChange={(v: "diy" | "kit") => setType(v)}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="diy">DIY Build</SelectItem>
                        <SelectItem value="kit">Official Kit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lat">Latitude (Optional)</Label>
                      <Input id="lat" type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="45.52" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lng">Longitude (Optional)</Label>
                      <Input id="lng" type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="-122.68" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button onClick={() => setStep(2)} disabled={!name}>Next</Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
                    {deviceTypes.map(dt => (
                      <Card
                        key={dt.id}
                        className={`cursor-pointer transition-colors ${deviceTypeId === dt.id ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}
                        onClick={() => setDeviceTypeId(dt.id)}
                      >
                        <CardContent className="p-4">
                          <div className="font-medium text-sm">{dt.name}</div>
                          <div className="text-xs text-muted-foreground mt-1 capitalize">{dt.category} · {dt.connectivity}</div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                    <div className="flex gap-2">
                      <Button variant="ghost" onClick={() => { setDeviceTypeId(""); setStep(3); }} className="text-muted-foreground">Skip</Button>
                      <Button onClick={() => setStep(3)} disabled={!deviceTypeId}>Next</Button>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-1">
                    {sensorTypes.map(st => (
                      <div key={st.id} className="flex items-center space-x-2 bg-muted/30 p-3 rounded-lg border border-border/50">
                        <Checkbox
                          id={st.id}
                          checked={selectedSensors.includes(st.id)}
                          onCheckedChange={() => toggleSensor(st.id)}
                        />
                        <div className="grid gap-1.5 leading-none cursor-pointer" onClick={() => toggleSensor(st.id)}>
                          <Label htmlFor={st.id} className="cursor-pointer">{st.name}</Label>
                          <p className="text-xs text-muted-foreground">Unit: {st.unit}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                    <Button onClick={handleCreate} disabled={createStation.isPending}>
                      {createStation.isPending ? "Creating..." : "Create Station"}
                    </Button>
                  </div>
                </div>
              )}

              {step === 4 && createdStation && (
                <div className="space-y-6 animate-in fade-in">
                  <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
                    <Label className="text-primary font-medium mb-2 block">Secret Ingest Token</Label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-background p-2 rounded text-sm break-all font-mono">
                        {createdStation.ingest_token}
                      </code>
                      <Button variant="outline" size="icon" onClick={copyToken}>
                        {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Use this token to authenticate API requests from your device. Keep it secret.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>cURL Example</Label>
                    <pre className="bg-muted p-3 rounded-lg text-xs font-mono overflow-x-auto text-muted-foreground">
{`curl -X POST ${SUPABASE_URL}/rest/v1/rpc/ingest_reading \\
-H "Content-Type: application/json" \\
-H "apikey: <SUPABASE_ANON_KEY>" \\
-d '{
  "p_ingest_token": "${createdStation.ingest_token}",
  "p_temperature": 25.4
}'`}
                    </pre>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button onClick={() => setOpen(false)}>Done</Button>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))
        ) : stations?.length === 0 ? (
          <div className="col-span-full p-12 border border-dashed border-border rounded-xl text-center">
            <p className="text-muted-foreground text-lg mb-2">No instruments registered.</p>
            <p className="text-sm text-muted-foreground opacity-80 mb-6">Deploy a station to start contributing to the dataset.</p>
            <Button variant="outline" onClick={() => setOpen(true)}>Register Station</Button>
          </div>
        ) : (
          stations?.map(station => (
            <Link key={station.id} href={`/stations/${station.id}`}>
              <Card className="hover:bg-primary/5 transition-colors cursor-pointer border-border/50 h-full">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-serif text-lg text-primary">{station.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`h-2 w-2 rounded-full ${station.status === "active" ? "bg-green-500" : station.status === "maintenance" ? "bg-yellow-500" : "bg-red-500"}`} />
                        <span className="text-sm text-muted-foreground capitalize">{station.status}</span>
                      </div>
                    </div>
                    <div className="text-xs bg-secondary/10 text-secondary-foreground px-2 py-1 rounded capitalize">
                      {station.station_type}
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground mt-6 pt-4 border-t border-border/50 flex justify-between">
                    <span>Registered {format(new Date(station.created_at), "MMM d, yyyy")}</span>
                    {(station.latitude && station.longitude) ? (
                      <span className="font-mono">{station.latitude.toFixed(3)}, {station.longitude.toFixed(3)}</span>
                    ) : (
                      <span>No location data</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
