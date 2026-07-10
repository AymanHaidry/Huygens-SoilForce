import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";

export type Station = {
  id: string;
  owner_id: string;
  institution_id: string | null;
  device_type_id: string | null;
  name: string;
  station_type: 'diy' | 'kit';
  latitude: number | null;
  longitude: number | null;
  status: 'active' | 'offline' | 'maintenance';
  ingest_token: string;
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
  account_type: 'individual' | 'student' | 'educator' | 'researcher' | 'hobbyist' | 'institution_admin';
  institution_id: string | null;
  bio?: string | null;
  location?: string | null;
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
    mutationFn: async (data: Omit<Station, 'id' | 'created_at' | 'status' | 'ingest_token'>) => {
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

export type Institution = {
  id: string;
  name: string;
  kind: 'school' | 'university' | 'agency' | 'company' | 'nonprofit' | 'other';
  city: string | null;
  state: string | null;
  country: string | null;
  website: string | null;
  verified: boolean;
  created_by: string | null;
  created_at: string;
};

export type InstitutionMember = {
  id: string;
  institution_id: string;
  user_id: string;
  role: 'admin' | 'member';
  invited_email: string | null;
  status: 'active' | 'pending' | 'removed';
  created_at: string;
  profiles?: { full_name: string | null };
};

export type DeviceType = {
  id: string;
  slug: string;
  name: string;
  category: 'microcontroller' | 'sbc' | 'kit';
  connectivity: 'wifi' | 'lorawan' | 'cellular' | 'ethernet' | 'bluetooth';
  description: string | null;
};

export type SensorType = {
  id: string;
  slug: string;
  name: string;
  unit: string;
  category: string;
};

export type StationSensor = {
  id: string;
  station_id: string;
  sensor_type_id: string;
  sensor_types?: SensorType;
};

export function useInstitutions() {
  return useQuery({
    queryKey: ['institutions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as Institution[];
    },
  });
}

export function useInstitution(id: string) {
  return useQuery({
    queryKey: ['institution', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as Institution;
    },
    enabled: !!id,
  });
}

export function useCreateInstitution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Institution, 'id' | 'verified' | 'created_at'>) => {
      const { data: result, error } = await supabase
        .from('institutions')
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      return result as Institution;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] });
      queryClient.setQueryData(['institution', data.id], data);
    },
  });
}

export function useInstitutionMembers(institutionId: string) {
  return useQuery({
    queryKey: ['institution-members', institutionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('institution_members')
        .select(`
          *,
          profiles(full_name)
        `)
        .eq('institution_id', institutionId);
      if (error) throw error;
      return data as InstitutionMember[];
    },
    enabled: !!institutionId,
  });
}

export function useInviteInstitutionMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { institution_id: string; invited_email: string; role?: 'admin' | 'member'; user_id?: string }) => {
      const insertData: any = {
        institution_id: data.institution_id,
        invited_email: data.invited_email,
        role: data.role || 'member',
        status: 'pending',
      };
      if (data.user_id) insertData.user_id = data.user_id;

      const { data: result, error } = await supabase
        .from('institution_members')
        .insert(insertData)
        .select()
        .single();
      if (error) throw error;
      return result;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['institution-members', data.institution_id] });
    },
  });
}

export function useUpdateInstitutionMemberRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: 'admin' | 'member' }) => {
      const { data, error } = await supabase
        .from('institution_members')
        .update({ role })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['institution-members', data.institution_id] });
    },
  });
}

export function useRemoveInstitutionMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('institution_members')
        .delete()
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      if (data?.institution_id) {
        queryClient.invalidateQueries({ queryKey: ['institution-members', data.institution_id] });
      }
    },
  });
}

export function useDeviceTypes() {
  return useQuery({
    queryKey: ['device-types'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('device_types')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as DeviceType[];
    },
  });
}

export function useSensorTypes() {
  return useQuery({
    queryKey: ['sensor-types'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sensor_types')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as SensorType[];
    },
  });
}

export function useCreateStationSensors() {
  return useMutation({
    mutationFn: async ({ stationId, sensorTypeIds }: { stationId: string; sensorTypeIds: string[] }) => {
      const inserts = sensorTypeIds.map((id) => ({
        station_id: stationId,
        sensor_type_id: id,
      }));
      const { data, error } = await supabase
        .from('station_sensors')
        .insert(inserts)
        .select();
      if (error) throw error;
      return data;
    },
  });
}

export function useStationSensors(stationId: string) {
  return useQuery({
    queryKey: ['station-sensors', stationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('station_sensors')
        .select(`
          *,
          sensor_types(*)
        `)
        .eq('station_id', stationId);
      if (error) throw error;
      return data as StationSensor[];
    },
    enabled: !!stationId,
  });
}

export function useAllReadingsFiltered({
  sensorTypeSlug,
  institutionId,
  startDate,
  endDate,
  page = 1,
  pageSize = 50,
}: {
  sensorTypeSlug?: string;
  institutionId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ['readings-filtered', { sensorTypeSlug, institutionId, startDate, endDate, page, pageSize }],
    queryFn: async () => {
      let query = supabase
        .from('readings')
        .select('*, stations!inner(*)', { count: 'exact' });

      if (institutionId) {
        query = query.eq('stations.institution_id', institutionId);
      }

      if (sensorTypeSlug) {
        const column = sensorTypeSlug.replace('-', '_');
        query = query.not(column, 'is', null);
      }

      if (startDate) {
        query = query.gte('recorded_at', startDate);
      }
      if (endDate) {
        query = query.lte('recorded_at', endDate);
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to).order('recorded_at', { ascending: false });

      const { data, error, count } = await query;
      if (error) throw error;

      return {
        rows: data as any[],
        count: count || 0,
      };
    },
  });
}

export function useNetworkStatsExtended() {
  return useQuery({
    queryKey: ['network-stats-extended'],
    queryFn: async () => {
      const { count: institutionsCount } = await supabase
        .from('institutions')
        .select('*', { count: 'exact', head: true });

      const { count: stationsCount } = await supabase
        .from('stations')
        .select('*', { count: 'exact', head: true });

      const { count: readingsCount } = await supabase
        .from('readings')
        .select('*', { count: 'exact', head: true });

      const { data: stationSensors } = await supabase
        .from('station_sensors')
        .select('sensor_type_id');
      
      const distinctSensors = new Set(stationSensors?.map(s => s.sensor_type_id)).size;

      return {
        totalInstitutions: institutionsCount || 0,
        totalStations: stationsCount || 0,
        totalReadings: readingsCount || 0,
        distinctSensorTypes: distinctSensors
      };
    },
  });
}
