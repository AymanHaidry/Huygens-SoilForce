import { useNetworkStations } from "@/hooks/use-supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";

// Fix for default marker icon in react-leaflet
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadowUrl from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadowUrl,
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function Network() {
  const { data: stations, isLoading } = useNetworkStations();

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)]">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-serif text-primary mb-2">Global Network</h1>
        <p className="text-muted-foreground font-light mb-8 max-w-2xl">
          Observe the active deployment of sensors across the world. Each node contributes to our shared understanding of the environment.
        </p>
        
        <div className="h-[60vh] rounded-xl overflow-hidden border border-border shadow-sm bg-card relative z-0">
          {isLoading ? (
            <Skeleton className="w-full h-full" />
          ) : (
            <MapContainer 
              center={[39.8283, -98.5795]} 
              zoom={4} 
              style={{ height: '100%', width: '100%' }}
              className="z-0"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              {stations?.map(station => (
                station.latitude && station.longitude && (
                  <Marker key={station.id} position={[station.latitude, station.longitude]}>
                    <Popup className="font-sans">
                      <div className="font-medium text-sm text-foreground">{station.name}</div>
                      <div className="text-xs text-muted-foreground mt-1 capitalize">
                        {station.station_type} • {station.status}
                      </div>
                      {(station.school as any)?.name && (
                        <div className="text-xs text-secondary mt-1">
                          {(station.school as any).name}
                        </div>
                      )}
                    </Popup>
                  </Marker>
                )
              ))}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
}
