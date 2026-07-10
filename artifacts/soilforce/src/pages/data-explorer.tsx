import { useState } from "react";
import { 
  useSensorTypes, 
  useInstitutions, 
  useAllReadingsFiltered 
} from "@/hooks/use-supabase";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

export default function DataExplorer() {
  const [sensorTypeSlug, setSensorTypeSlug] = useState<string>("");
  const [institutionId, setInstitutionId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const { data: sensorTypes, isLoading: isLoadingSensors } = useSensorTypes();
  const { data: institutions, isLoading: isLoadingInstitutions } = useInstitutions();

  const { data: readingsData, isLoading: isLoadingReadings } = useAllReadingsFiltered({
    sensorTypeSlug: sensorTypeSlug || undefined,
    institutionId: institutionId || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    pageSize,
  });

  const readings = readingsData?.rows || [];
  const totalCount = readingsData?.count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const selectedSensor = sensorTypes?.find(s => s.slug === sensorTypeSlug);
  const sensorColumn = sensorTypeSlug ? sensorTypeSlug.replace('-', '_') : null;

  const chartData = readings.slice().reverse().map(r => ({
    time: format(new Date(r.recorded_at), "MMM d, HH:mm"),
    value: sensorColumn ? Number(r[sensorColumn as keyof typeof r]) : 0,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif text-primary tracking-tight">Data Explorer</h1>
          <p className="text-muted-foreground mt-2">Filter, visualize, and export readings from across the network.</p>
        </div>
      </div>

      <Card className="mb-8 border-border/40 shadow-sm bg-card/50 backdrop-blur">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Sensor Type</label>
              <Select value={sensorTypeSlug} onValueChange={setSensorTypeSlug}>
                <SelectTrigger>
                  <SelectValue placeholder="Select sensor..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Sensors</SelectItem>
                  {sensorTypes?.map(sensor => (
                    <SelectItem key={sensor.id} value={sensor.slug}>
                      {sensor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Institution</label>
              <Select value={institutionId} onValueChange={setInstitutionId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select institution..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Institutions</SelectItem>
                  {institutions?.map(inst => (
                    <SelectItem key={inst.id} value={inst.id}>
                      {inst.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Start Date</label>
              <Input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">End Date</label>
              <Input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {sensorTypeSlug && readings.length > 0 && (
        <Card className="mb-8 border-border/40 shadow-sm bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg font-serif">
              {selectedSensor?.name} Overview
            </CardTitle>
            <CardDescription>Recent filtered values</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/40 shadow-sm bg-card/50">
        <div className="rounded-md border border-border/40 overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Institution</TableHead>
                {sensorTypeSlug ? (
                  <TableHead className="text-right">{selectedSensor?.name} ({selectedSensor?.unit})</TableHead>
                ) : (
                  <TableHead className="text-right">Metrics</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingReadings ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : readings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No readings found matching these filters.
                  </TableCell>
                </TableRow>
              ) : (
                readings.map((reading) => (
                  <TableRow key={reading.id}>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {format(new Date(reading.recorded_at), "yyyy-MM-dd HH:mm:ss")}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {reading.stations?.name || 'Unknown'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {institutions?.find(i => i.id === reading.stations?.institution_id)?.name || 'Independent'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {sensorTypeSlug && sensorColumn ? (
                        reading[sensorColumn] !== null ? Number(reading[sensorColumn]).toFixed(2) : '--'
                      ) : (
                        <span className="text-muted-foreground text-xs">
                          {reading.soil_moisture !== null ? `Soil: ${reading.soil_moisture}% ` : ''}
                          {reading.temperature !== null ? `Temp: ${reading.temperature}°C ` : ''}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border/40">
            <span className="text-sm text-muted-foreground">
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalCount)} of {totalCount} readings
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
