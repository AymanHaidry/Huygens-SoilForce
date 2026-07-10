import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useUserStations, useCreateStation } from "@/hooks/use-supabase";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function Stations() {
  const { user } = useAuth();
  const { data: stations, isLoading } = useUserStations(user?.id);
  const createStation = useCreateStation();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"diy" | "kit">("diy");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    await createStation.mutateAsync({
      name,
      station_type: type,
      latitude: lat ? parseFloat(lat) : null,
      longitude: lng ? parseFloat(lng) : null,
      owner_id: user.id,
      school_id: null,
    });
    
    setOpen(false);
    setName("");
    setLat("");
    setLng("");
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-serif text-primary mb-2">Instruments</h1>
          <p className="text-muted-foreground font-light">Manage your deployed sensor stations.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full px-6">Register Station</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">Register New Instrument</DialogTitle>
              <DialogDescription>
                Add a new station to the network to begin transmitting data.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-6 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Station Name</Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="e.g. South Garden Sensor" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Hardware Type</Label>
                  <Select value={type} onValueChange={(v: "diy" | "kit") => setType(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diy">DIY Build</SelectItem>
                      <SelectItem value="kit">Official Kit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lat">Latitude (Optional)</Label>
                    <Input 
                      id="lat" 
                      type="number" 
                      step="any" 
                      value={lat} 
                      onChange={(e) => setLat(e.target.value)} 
                      placeholder="45.52" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lng">Longitude (Optional)</Label>
                    <Input 
                      id="lng" 
                      type="number" 
                      step="any" 
                      value={lng} 
                      onChange={(e) => setLng(e.target.value)} 
                      placeholder="-122.68" 
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={createStation.isPending}>
                  {createStation.isPending ? "Registering..." : "Register"}
                </Button>
              </div>
            </form>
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
                        <span className={`h-2 w-2 rounded-full ${station.status === 'active' ? 'bg-green-500' : station.status === 'maintenance' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                        <span className="text-sm text-muted-foreground capitalize">{station.status}</span>
                      </div>
                    </div>
                    <div className="text-xs bg-secondary/10 text-secondary-foreground px-2 py-1 rounded capitalize">
                      {station.station_type}
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground mt-6 pt-4 border-t border-border/50 flex justify-between">
                    <span>Registered {format(new Date(station.created_at), 'MMM d, yyyy')}</span>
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
