
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Bus, BusStatus } from "@/types";

// Type for database insert/update operations
interface BusInsert {
  number: number;
  name?: string | null;
  driver?: string | null;
  driver_user_id?: string | null;
  route?: string | null;
  status?: string | null;
  eta?: number | null;
  location?: any;
  stop_location?: any;
  stop_name?: string | null;
}

interface BusUpdate {
  number?: number;
  name?: string | null;
  driver?: string | null;
  driver_user_id?: string | null;
  route?: string | null;
  status?: string | null;
  eta?: number | null;
  location?: any;
  stop_location?: any;
  stop_name?: string | null;
}

export const useBuses = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBuses = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("buses")
        .select("*")
        .order("number");

      if (error) throw error;
      
      // Cast the data to proper types
      const typedBuses: Bus[] = (data || []).map(bus => ({
        ...bus,
        status: bus.status as BusStatus || "On-Time"
      }));
      
      setBuses(typedBuses);
    } catch (error: any) {
      console.error("Error fetching buses:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createBus = async (busData: Partial<Bus>) => {
    try {
      // Convert to database format
      const insertData: BusInsert = {
        number: busData.number!,
        name: busData.name || null,
        driver: busData.driver || null,
        driver_user_id: busData.driver_user_id || null,
        route: busData.route || null,
        status: busData.status || "On-Time",
        eta: busData.eta || null,
        location: busData.location || null,
        stop_location: busData.stop_location || null,
        stop_name: busData.stop_name || null,
      };

      const { error } = await supabase
        .from("buses")
        .insert(insertData);
      
      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Bus created successfully" 
      });
      
      await fetchBuses();
      return true;
    } catch (error: any) {
      console.error("Error creating bus:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  const updateBus = async (id: string, busData: Partial<Bus>) => {
    try {
      // Convert to database format
      const updateData: BusUpdate = {
        ...(busData.number !== undefined && { number: busData.number }),
        ...(busData.name !== undefined && { name: busData.name }),
        ...(busData.driver !== undefined && { driver: busData.driver }),
        ...(busData.driver_user_id !== undefined && { driver_user_id: busData.driver_user_id }),
        ...(busData.route !== undefined && { route: busData.route }),
        ...(busData.status !== undefined && { status: busData.status }),
        ...(busData.eta !== undefined && { eta: busData.eta }),
        ...(busData.location !== undefined && { location: busData.location }),
        ...(busData.stop_location !== undefined && { stop_location: busData.stop_location }),
        ...(busData.stop_name !== undefined && { stop_name: busData.stop_name }),
      };

      const { error } = await supabase
        .from("buses")
        .update(updateData)
        .eq("id", id);
      
      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Bus updated successfully" 
      });
      
      await fetchBuses();
      return true;
    } catch (error: any) {
      console.error("Error updating bus:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteBus = async (id: string) => {
    try {
      const { error } = await supabase
        .from("buses")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Bus deleted successfully" 
      });
      
      await fetchBuses();
      return true;
    } catch (error: any) {
      console.error("Error deleting bus:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  return {
    buses,
    isLoading,
    fetchBuses,
    createBus,
    updateBus,
    deleteBus,
  };
};
