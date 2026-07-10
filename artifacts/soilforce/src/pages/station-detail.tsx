import { useRoute } from "wouter";
import { useStation, useStationReadings } from "@/hooks/use-supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function StationDetail() {
  const [, params] = useRoute("/stations/:id");
  const id = params?.id;
  
  const { data: station, isLoading: stationLoading } = useStation(id || "");
  const { data: readings, isLoading: readingsLoading } = useStationReadings(id || "");

  if (stationLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Skeleton className="h-10 w-64 mb-4" />
        <Skeleton className="h-4 w-32 mb-12" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!station) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl text-center">
        <h1 className="text-2xl font-serif text-primary">Instrument not found</h1>
      </div>
    );
  }

  const chartData = readings?.map(r => ({
    time: format(new Date(r.recorded_at), 'HH:mm'),
    temperature: r.temperature,
    humidity: r.humidity,
    moisture: r.soil_moisture,
  })) || [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl animate-in fade-in duration-700">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-serif text-primary">{station.name}</h1>
          <span className={`h-2.5 w-2.5 rounded-full ${station.status === 'active' ? 'bg-green-500' : station.status === 'maintenance' ? 'bg-yellow-500' : 'bg-red-500'}`} />
        </div>
        <p className="text-muted-foreground font-light capitalize">
          {station.station_type} Instrument • Registered {format(new Date(station.created_at), 'MMM d, yyyy')}
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-12">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium text-primary capitalize">{station.status}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Coordinates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-mono text-primary">
              {station.latitude ? `${station.latitude.toFixed(4)}, ${station.longitude?.toFixed(4)}` : 'Not set'}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Latest Temp</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-mono text-primary">
              {readings?.[readings.length - 1]?.temperature ? `${readings[readings.length - 1].temperature}°C` : '--'}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Latest Moisture</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-mono text-primary">
              {readings?.[readings.length - 1]?.soil_moisture ? `${readings[readings.length - 1].soil_moisture}%` : '--'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-12">
        <Card className="border-border/50 shadow-sm overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-card/30">
            <CardTitle className="text-lg font-serif">Environmental Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {readingsLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : chartData.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border border-dashed border-border rounded-lg">
                No observation data collected yet.
              </div>
            ) : (
              <div className="h-[400px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      stroke="var(--muted-foreground)" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="var(--muted-foreground)" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '0.5rem', fontSize: '12px' }}
                      itemStyle={{ color: 'var(--foreground)' }}
                    />
                    <Line type="monotone" dataKey="temperature" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} name="Temp (°C)" />
                    <Line type="monotone" dataKey="humidity" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} name="Humidity (%)" />
                    <Line type="monotone" dataKey="moisture" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={false} name="Moisture (%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
