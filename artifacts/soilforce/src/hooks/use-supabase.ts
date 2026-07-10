import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";

export type Station = {
  id: string;
  owner_id: string;
  school_id: string | null;
  name: string;
  station_type: 'diy' | 'kit';
  latitude: number | null;
  longitude: number | null;
  status: 'active' | 'offline' | 'maintenance';
  created_at: string;
};

export type Reading = {
  id: string;
  station_id: string;
  recorded_at: string;
  soil_moisture: number | null;
  temperature: number | null;
  humidity: number | null;
  pressure: number | null;
  rainfall: number | null;
  light: number | null;
  battery_voltage: number | null;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  role: 'individual' | 'student' | 'teacher' | 'admin';
  school_id: string | null;
  created_at: string;
};

export function useUserStations(userId: string | undefined) {
  return useQuery({
    queryKey: ['stations', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Station[];
    },
    enabled: !!userId,
  });
}

export function useNetworkStations() {
  return useQuery({
    queryKey: ['stations', 'network'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stations')
        .select(`
          *,
          school:schools(name)
        `)
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);
      
      if (error) throw error;
      return data;
    },
  });
}

export function useStation(id: string) {
  return useQuery({
    queryKey: ['station', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stations')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Station;
    },
    enabled: !!id,
  });
}

export function useStationReadings(stationId: string) {
  return useQuery({
    queryKey: ['readings', stationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('readings')
        .select('*')
        .eq('station_id', stationId)
        .order('recorded_at', { ascending: true })
        .limit(100);
      
      if (error) throw error;
      return data as Reading[];
    },
    enabled: !!stationId,
  });
}

export function useRecentReadings(userId: string | undefined) {
  return useQuery({
    queryKey: ['recent-readings', userId],
    queryFn: async () => {
      if (!userId) return [];
      // Fetch user's stations first
      const { data: stations, error: stationsError } = await supabase
        .from('stations')
        .select('id')
        .eq('owner_id', userId);
        
      if (stationsError) throw stationsError;
      if (!stations || stations.length === 0) return [];
      
      const stationIds = stations.map(s => s.id);
      
      const { data, error } = await supabase
        .from('readings')
        .select(`
          *,
          station:stations(name)
        `)
        .in('station_id', stationIds)
        .order('recorded_at', { ascending: false })
        .limit(5);
        
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      return data as Profile;
    },
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string, data: Partial<Profile> }) => {
      const { data: result, error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['profile', data.id], data);
    },
  });
}

export function useCreateStation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Station, 'id' | 'created_at' | 'status'>) => {
      const { data: result, error } = await supabase
        .from('stations')
        .insert(data)
        .select()
        .single();
        
      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['stations', data.owner_id] });
      queryClient.invalidateQueries({ queryKey: ['stations', 'network'] });
    },
  });
}

export function useNetworkStats() {
  return useQuery({
    queryKey: ['network-stats'],
    queryFn: async () => {
      const { count: stationsCount, error: stationsError } = await supabase
        .from('stations')
        .select('*', { count: 'exact', head: true });
        
      if (stationsError) throw stationsError;
      
      // We will estimate readings or just get a small count for now.
      const { count: readingsCount, error: readingsError } = await supabase
        .from('readings')
        .select('*', { count: 'exact', head: true });
        
      if (readingsError) throw readingsError;
      
      return {
        totalStations: stationsCount || 0,
        totalReadings: readingsCount || 0
      };
    }
  })
}