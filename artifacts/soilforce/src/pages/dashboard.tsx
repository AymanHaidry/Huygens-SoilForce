import { useAuth } from "@/hooks/use-auth";
import { useUserStations, useRecentReadings, useNetworkStats } from "@/hooks/use-supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stations, isLoading: stationsLoading } = useUserStations(user?.id);
  const { data: readings, isLoading: readingsLoading } = useRecentReadings(user?.id);
  const { data: stats, isLoading: statsLoading } = useNetworkStats();

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl animate-in fade-in duration-700">
      <div className="mb-12">
        <h1 className="text-3xl font-serif text-primary mb-2">Observation Dashboard</h1>
        <p className="text-muted-foreground font-light">Monitor your instruments and view network activity.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Your Stations</CardTitle>
          </CardHeader>
          <CardContent>
            {stationsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-serif text-primary">{stations?.length || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Network Stations</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-3xl font-serif text-primary">{stats?.totalStations || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Readings</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-3xl font-serif text-primary">{stats?.totalReadings?.toLocaleString() || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-serif text-primary">Your Instruments</h2>
            <Link href="/stations" className="text-sm text-secondary hover:text-primary transition-colors">
              View all &rarr;
            </Link>
          </div>
          
          <div className="space-y-4">
            {stationsLoading ? (
              Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))
            ) : stations?.length === 0 ? (
              <div className="p-8 border border-dashed border-border rounded-xl text-center">
                <p className="text-muted-foreground mb-4">You haven't deployed any stations yet.</p>
                <Link href="/stations" className="text-primary hover:underline underline-offset-4">
                  Register your first station
                </Link>
              </div>
            ) : (
              stations?.slice(0, 4).map(station => (
                <Link key={station.id} href={`/stations/${station.id}`}>
                  <Card className="hover:bg-primary/5 transition-colors cursor-pointer border-border/50">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-primary">{station.name}</div>
                        <div className="text-sm text-muted-foreground capitalize">{station.station_type} • {station.status}</div>
                      </div>
                      <div className="text-muted-foreground opacity-50">&rarr;</div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-serif text-primary mb-6">Recent Observations</h2>
          <div className="space-y-4">
            {readingsLoading ? (
              Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))
            ) : readings?.length === 0 ? (
              <div className="p-8 border border-dashed border-border rounded-xl text-center">
                <p className="text-muted-foreground">No recent data received.</p>
                <p className="text-sm text-muted-foreground opacity-80 mt-2">Make sure your instruments are active and transmitting.</p>
              </div>
            ) : (
              readings?.map(reading => (
                <Card key={reading.id} className="border-border/50 bg-card/30">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-sm font-medium text-primary">{(reading.station as any)?.name}</div>
                      <div className="text-xs text-muted-foreground">{format(new Date(reading.recorded_at), 'MMM d, h:mm a')}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      {reading.temperature !== null && (
                        <div>
                          <div className="text-xs text-muted-foreground">Temp</div>
                          <div className="font-mono text-sm">{reading.temperature}°C</div>
                        </div>
                      )}
                      {reading.humidity !== null && (
                        <div>
                          <div className="text-xs text-muted-foreground">Humidity</div>
                          <div className="font-mono text-sm">{reading.humidity}%</div>
                        </div>
                      )}
                      {reading.soil_moisture !== null && (
                        <div>
                          <div className="text-xs text-muted-foreground">Moisture</div>
                          <div className="font-mono text-sm">{reading.soil_moisture}%</div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
