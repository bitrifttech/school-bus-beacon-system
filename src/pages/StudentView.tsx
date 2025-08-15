import { useEffect, useState } from "react";
import Map from "@/components/Map";
import BusStatusBadge from "@/components/BusStatusBadge";
import { getBusById, currentStudentBusId, mockStudents } from "@/utils/mockData";
import { Clock, MapPin, IdCard, Settings, Bus } from "lucide-react";
import UserSettingsPanel from "@/components/UserSettings/UserSettingsPanel";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";

const StudentView = () => {
  const { user } = useAuth();
  const [bus, setBus] = useState<any>(null);
  const [mapEta, setMapEta] = useState<number | null>(null);
  const [stopLocation, setStopLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  // Generate a child ID from the user ID
  const childId = user ? user.id.substring(0, 8) : null;
  
  const copyIdToClipboard = () => {
    if (childId) {
      navigator.clipboard.writeText(childId);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Child ID copied to clipboard"
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  // Load user's bus assignment from database or fallback to mock data
  useEffect(() => {
    const loadUserBusAssignment = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        console.log("Looking up bus assignment for user", user.id);
        
        // Try to get user's bus assignment from database
        const { data: assignment, error } = await supabase
          .from('user_bus_assignments')
          .select('bus_id')
          .eq('user_id', user.id)
          .maybeSingle();
          
        let busId = null;
        
        if (error) {
          console.error("Error fetching bus assignment:", error);
        }
        
        if (assignment?.bus_id) {
          busId = assignment.bus_id;
          console.log("Found bus assignment:", busId);
        } else {
          // Fallback to mock data
          busId = currentStudentBusId;
          console.log("No bus assignment found, using mock data:", busId);
        }
        
        // Get bus data from database
        if (busId) {
          const { data: busData, error: busError } = await supabase
            .from('buses')
            .select('*')
            .eq('id', busId)
            .maybeSingle();
            
          if (busError) {
            console.error("Error fetching bus data:", busError);
          }
            
          if (busData) {
            console.log("Found bus data:", busData);
            setBus(busData);
          } else {
            console.log("Falling back to mock bus data");
            // Fallback to mock data
            const mockBus = getBusById(busId);
            if (mockBus) {
              setBus(mockBus);
              console.log("Setting mock bus:", mockBus);
            } else {
              console.error("Could not find mock bus with ID:", busId);
              // Try to get the first available bus
              const firstMockBus = getBusById('bus-1');
              if (firstMockBus) {
                setBus(firstMockBus);
                console.log("Using first available mock bus:", firstMockBus);
              }
            }
          }
          
          // Get stop location from mock data (fallback)
          const currentStudent = mockStudents.find(student => student.bus_id === busId);
          if (currentStudent?.stop_location) {
            setStopLocation(currentStudent.stop_location);
            console.log("Found stop location:", currentStudent.stop_location);
          } else {
            // Fallback to first student with matching bus ID
            const anyStudentWithBus = mockStudents.find(student => student.bus_id === busId);
            if (anyStudentWithBus?.stop_location) {
              setStopLocation(anyStudentWithBus.stop_location);
              console.log("Using fallback stop location:", anyStudentWithBus.stop_location);
            }
          }
        }
      } catch (err) {
        console.error("Error loading bus assignment:", err);
        
        // Fallback to mock data
        const mockBus = getBusById(currentStudentBusId);
        if (mockBus) {
          setBus(mockBus);
          const currentStudent = mockStudents.find(student => student.bus_id === currentStudentBusId);
          if (currentStudent?.stop_location) {
            setStopLocation(currentStudent.stop_location);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    
    loadUserBusAssignment();
  }, [user]);

  // Update the bus data periodically
  useEffect(() => {
    if (!bus) return;
    
    const interval = setInterval(() => {
      // Try to update from database first
      const updateBusData = async () => {
        try {
          const { data, error } = await supabase
            .from('buses')
            .select('*')
            .eq('id', bus.id)
            .maybeSingle();
            
          if (!error && data) {
            console.log("Refreshed bus data from database");
            setBus(data);
            return;
          }
          
          // Fallback to mock data
          const updatedBus = getBusById(bus.id);
          if (updatedBus) {
            console.log("Refreshed bus data from mock data");
            setBus(updatedBus);
          } else {
            console.error("Could not find bus with ID:", bus.id);
          }
        } catch (error) {
          console.error("Error updating bus data:", error);
          
          // Fallback to mock data
          const updatedBus = getBusById(bus.id);
          if (updatedBus) {
            setBus(updatedBus);
          }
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
        <header className="bg-white shadow-sm p-4 border-b">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-xl font-semibold text-gray-900">Student Dashboard</h1>
            <Button 
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
              onClick={() => setSettingsOpen(!settingsOpen)}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </header>
        
        <div className="flex items-center justify-center flex-1 p-4">
          <Card className="w-full max-w-md">
            <CardContent className="p-6 text-center">
              <Bus className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h2 className="text-xl font-semibold mb-2">No Bus Assigned</h2>
              <p className="text-gray-600 mb-4">
                You don't have a bus assigned yet. Please assign a bus to start tracking.
              </p>
              <Button 
                onClick={() => setSettingsOpen(true)}
                className="w-full"
              >
                <Bus className="w-4 h-4 mr-2" />
                Assign Bus
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {settingsOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
              <CardContent className="p-0">
                <UserSettingsPanel onClose={() => setSettingsOpen(false)} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm py-3 px-4 border-b">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-bus text-bus-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg shadow-sm">
              {bus.number}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Bus #{bus.number}</h1>
              <p className="text-sm text-gray-500">{bus.route}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <BusStatusBadge status={bus.status} className="text-sm px-3 py-1" />
            
            <Button 
              variant="outline"
              size="sm"
              className="flex items-center gap-1"
              onClick={() => setSettingsOpen(!settingsOpen)}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 relative">
        {/* Map */}
        <Map 
          bus={bus} 
          stopLocation={stopLocation} 
          onEtaUpdate={setMapEta}
          hideUserLocation={false}
        />
      </div>

      {/* Info cards */}
      <div className="bg-white p-4 shadow-inner">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-4">
          {/* ETA Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="bg-gray-100 p-3 rounded-full">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Estimated arrival</div>
                <div className="text-xl font-bold">
                  {bus.status === "Cancelled" 
                    ? "Cancelled" 
                    : formatETA(mapEta)}
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Stop Location Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="bg-gray-100 p-3 rounded-full">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-500">Stop location</div>
                <div className="font-bold">{bus.stop_name || "No stop assigned"}</div>
                {bus.stop_name && <div className="text-xs text-gray-500">Tap bus stop on map for details</div>}
              </div>
            </CardContent>
          </Card>
          
          {/* Child ID Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="bg-gray-100 p-3 rounded-full">
                <IdCard className="w-6 h-6 text-primary" />
              </div>
              <div className="flex flex-col">
                <div className="text-sm font-medium text-gray-500">Child ID</div>
                <div className="font-mono font-bold">{childId}</div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="mt-1 h-6 p-0 text-primary text-sm hover:text-primary/90" 
                  onClick={copyIdToClipboard}
                >
                  {copied ? "Copied!" : "Copy ID"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Settings Panel */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardContent className="p-0">
              <UserSettingsPanel onClose={() => setSettingsOpen(false)} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default StudentView;
