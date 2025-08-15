
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface AvailableBus {
  id: string;
  number: number;
  route: string | null;
  driver_user_id: string | null;
}

export const useAvailableBuses = () => {
  const [buses, setBuses] = useState<AvailableBus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBuses = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('buses')
        .select('id, number, route, driver_user_id')
        .order('number');

      if (error) throw error;
      
      setBuses(data || []);
    } catch (error: any) {
      console.error('Error fetching buses:', error);
      toast({
        title: "Error",
        description: "Failed to fetch available buses",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  return {
    buses,
    isLoading,
    refetch: fetchBuses,
  };
};
