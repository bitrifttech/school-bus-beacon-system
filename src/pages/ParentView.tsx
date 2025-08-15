import { useEffect, useState } from "react";
import Map from "@/components/Map";
import { getBusById } from "@/utils/mockData";
import UserSettingsPanel from "@/components/UserSettings/UserSettingsPanel";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { ParentHeader } from "@/components/Parent/ParentHeader";
import { ParentFooter } from "@/components/Parent/ParentFooter";

interface Child {
  id: string;
  name: string;
}

const ParentView = () => {
  const { user } = useAuth();
  const [bus, setBus] = useState<any>(null);
  const [mapEta, setMapEta] = useState<number | null>(null);
  const [currentChild, setCurrentChild] = useState<Child | null>(null);
  const [stopLocation, setStopLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  
  // Fetch child's bus information
  const fetchChildBusInfo = async (child: Child) => {
    if (!user || !child) return;
    
    try {
      setLoading(true);
      
      let studentData = null;
      let busData = null;
      
      // First try to find student by ID
      if (child.id) {
        const { data: student, error: studentError } = await supabase
          .from('students')
          .select('*, buses(*)')
          .eq('id', child.id)
          .maybeSingle();
          
        if (!studentError && student) {
          studentData = student;
          if (student.stop_location) {
            setStopLocation(student.stop_location);
          }
          if (student.buses) {
            busData = student.buses;
          }
          console.log("Found student data:", student);
        }
      }
      
      // If not found by ID, try by name
      if (!studentData && child.name) {
        const { data: student, error: studentError } = await supabase
          .from('students')
          .select('*, buses(*)')
          .eq('name', child.name)
          .maybeSingle();
          
        if (!studentError && student) {
          studentData = student;
          if (student.stop_location) {
            setStopLocation(student.stop_location);
          }
          if (student.buses) {
            busData = student.buses;
          }
          console.log("Found student data by name:", student);
        }
      }
      
      // If we have student data but no bus data through the join, try to fetch bus separately
      if (studentData && !busData && studentData.bus_id) {
        const { data: separateBusData, error: busError } = await supabase
          .from('buses')
          .select('*')
          .eq('id', studentData.bus_id)
          .maybeSingle();
          
        if (!busError && separateBusData) {
          busData = separateBusData;
          console.log("Found bus data separately:", separateBusData);
        }
      }
      
      // If still no bus data, try to find through user_bus_assignments as fallback
      if (!busData && user) {
        const { data: assignment, error: assignmentError } = await supabase
          .from('user_bus_assignments')
          .select('buses(*)')
          .eq('user_id', user.id)
          .maybeSingle();
          
        if (!assignmentError && assignment?.buses) {
          busData = assignment.buses;
          console.log("Found bus via user assignment:", assignment.buses);
        }
      }
      
      // Set the bus data or show no assignment message
      if (busData) {
        setBus(busData);
        console.log("Setting bus data:", busData);
      } else {
        setBus(null);
        console.log("No bus assigned to student:", child.name);
        toast({
          title: "No bus assigned",
          description: `${child.name} does not have a bus assigned`,
        });
      }
    } catch (error) {
      console.error("Error fetching child information:", error);
      toast({
        title: "Error",
        description: "Failed to load child and bus information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Initial load of child information
  useEffect(() => {
    const initializeChildInfo = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        
        if (!currentUser) {
          toast({
            title: "Error",
            description: "Unable to fetch user information",
            variant: "destructive",
          });
          return;
        }
        
        const childId = currentUser.user_metadata?.child_id;
        const childName = currentUser.user_metadata?.child_name;
        
        if (childId || childName) {
          setCurrentChild({
            id: childId || '',
            name: childName || `Child ID: ${childId}`
          });
        }
      } catch (error) {
        console.error("Error initializing child information:", error);
        toast({
          title: "Error",
          description: "Failed to initialize child information",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    initializeChildInfo();
  }, [user]);

  // Fetch bus info when current child changes
  useEffect(() => {
    if (currentChild) {
      fetchChildBusInfo(currentChild);
    }
  }, [currentChild, user]);

  // Update the bus data periodically
  useEffect(() => {
    if (!bus) return;
    
    const interval = setInterval(() => {
      const updateBusData = async () => {
        try {
          const { data, error } = await supabase
            .from('buses')
            .select('*')
            .eq('id', bus.id)
            .maybeSingle();
            
          if (!error && data) {
            setBus(data);
            return;
          }
          
          const updatedBus = getBusById(bus.id);
          if (updatedBus) {
            setBus(updatedBus);
          }
        } catch (error) {
          console.error("Error updating bus data:", error);
        }
      };
      
      updateBusData();
    }, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [bus]);

  const formatETA = (minutes: number | null) => {
    if (minutes === null) return "Calculating...";
    if (minutes === 0) return "Arriving now";
    if (minutes === 1) return "1 minute";
    return `${minutes} minutes`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading bus information...</p>
      </div>
    );
  }

  if (!bus) {
    return (
      <div className="flex flex-col h-screen">
        <ParentHeader
          currentChild={currentChild}
          onChildChange={setCurrentChild}
          bus={null}
          onSettingsClick={() => setShowSettings(!showSettings)}
        />
        
        <div className="flex items-center justify-center flex-1">
          <p>No bus assigned to {currentChild?.name || "selected child"}. Please contact your school administrator.</p>
        </div>
        
        {showSettings && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
              <CardContent className="p-0">
                <UserSettingsPanel onClose={() => setShowSettings(false)} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <ParentHeader
        currentChild={currentChild}
        onChildChange={setCurrentChild}
        bus={bus}
        onSettingsClick={() => setShowSettings(!showSettings)}
      />

      <div className="flex-1 relative">
        <Map 
          bus={bus} 
          stopLocation={stopLocation} 
          onEtaUpdate={setMapEta}
          hideUserLocation
        />
      </div>

      <ParentFooter
        currentChild={currentChild}
        bus={bus}
        mapEta={mapEta}
      />
      
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardContent className="p-0">
              <UserSettingsPanel onClose={() => setShowSettings(false)} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ParentView;
