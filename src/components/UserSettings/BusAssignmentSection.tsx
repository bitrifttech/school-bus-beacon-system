
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Bus, UserRole } from "@/types";

interface BusAssignmentSectionProps {
  userId: string;
  userRole: UserRole;
}

export const BusAssignmentSection: React.FC<BusAssignmentSectionProps> = ({ userId, userRole }) => {
  const [availableBuses, setAvailableBuses] = useState<Bus[]>([]);
  const [busId, setBusId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const { data, error } = await supabase
          .from('buses')
          .select('id, number, name')
          .order('number');
          
        if (error) {
          console.error("Error fetching buses:", error);
          return;
        }
        
        if (data) {
          setAvailableBuses(data as Bus[]);
        }
      } catch (err) {
        console.error("Error fetching buses:", err);
      }
    };
    
    const fetchUserBus = async () => {
      if (!userId) return;
      
      try {
        const { data, error } = await supabase
          .from('user_bus_assignments')
          .select('bus_id')
          .eq('user_id', userId)
          .maybeSingle();
          
        if (error) {
          console.error("Error fetching user bus:", error);
          return;
        }
        
        if (data && data.bus_id) {
          setBusId(data.bus_id);
        }
      } catch (err) {
        console.error("Error fetching user bus:", err);
      }
    };
    
    fetchBuses();
    fetchUserBus();
  }, [userId]);
  
  const handleBusChange = async () => {
    if (!userId || !busId) return;
    
    setIsLoading(true);
    try {
      const { data: existingAssignment, error: fetchError } = await supabase
        .from('user_bus_assignments')
        .select('id, bus_id')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (fetchError) {
        throw fetchError;
      }
      
      if (existingAssignment) {
        const { error: busError } = await supabase
          .from('user_bus_assignments')
          .update({ bus_id: busId })
          .eq('user_id', userId);
        
        if (busError) throw busError;
      } else {
        const { error: busError } = await supabase
          .from('user_bus_assignments')
          .insert({ user_id: userId, bus_id: busId });
        
        if (busError) throw busError;
      }
      
      toast({
        title: "Success",
        description: "Bus assignment updated successfully",
      });
    } catch (err) {
      console.error("Error updating bus assignment:", err);
      toast({
        title: "Error",
        description: "Failed to update bus assignment",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (userRole !== 'student' && userRole !== 'parent') {
    return null;
  }
  
  return (
    <div>
      <h3 className="font-medium mb-2">Bus Assignment</h3>
      <div className="space-y-4">
        <Select value={busId} onValueChange={(value) => setBusId(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a bus" />
          </SelectTrigger>
          <SelectContent>
            {availableBuses.map((bus) => (
              <SelectItem key={bus.id} value={bus.id}>
                Bus #{bus.number} {bus.name ? `- ${bus.name}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button 
          onClick={handleBusChange} 
          disabled={isLoading || !busId}
          className="w-full"
        >
          {isLoading ? "Updating..." : "Update Bus Assignment"}
        </Button>
      </div>
    </div>
  );
};
