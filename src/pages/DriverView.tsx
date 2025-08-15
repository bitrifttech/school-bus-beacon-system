import { useState, useEffect } from "react";
import { 
  Bus, 
  BusStatus, 
  StudentStatus
} from "@/types/index";
import { mockBuses } from "@/utils/mockData";
import StudentList from "@/components/StudentList";
import NotificationDialog from "@/components/NotificationDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import UserSettingsPanel from "@/components/UserSettings/UserSettingsPanel";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useRoleProfile } from "@/hooks/useRoleProfile";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useAvailableBuses } from "@/hooks/useAvailableBuses";
import { toast } from "@/hooks/use-toast";
import { DriverHeader } from "@/components/Driver/DriverHeader";
import { StudentStatsCards } from "@/components/Driver/StudentStatsCards";
import { NavigationSidebar } from "@/components/Driver/NavigationSidebar";

interface Student {
  id: string;
  name: string;
  grade: number;
  bus_id: string;
  stop_location: any;
  status: StudentStatus;
  profile_id: string | null;
}

const DriverView = () => {
  const { user } = useAuth();
  const geolocation = useGeolocation();
  const { roleProfile: driverProfile, isLoading: profileLoading, error: profileError } = useRoleProfile(
    user?.id || '', 
    'driver'
  );
  const { buses: availableBuses, isLoading: isLoadingBuses, refetch: refetchBuses } = useAvailableBuses();
  
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [etaToNextStop, setEtaToNextStop] = useState<number | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  // Calculate ETA to next stop using Mapbox Directions API
  const calculateEtaToNextStop = async (currentLocation: { lat: number; lng: number }, nextStop: { lat: number; lng: number }) => {
    try {
      const mapboxKey = 'pk.eyJ1IjoiYmx1ZWFudDEwMSIsImEiOiJjbTloczE2YWswNG5nMmpwbXFjMHBqaGV0In0.sndrK_MJSEROHsleWxtN7g';
      const response = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/driving/${currentLocation.lng},${currentLocation.lat};${nextStop.lng},${nextStop.lat}?access_token=${mapboxKey}`
      );
      
      const data = await response.json();
      
      if (data.routes && data.routes.length > 0) {
        const durationInSeconds = data.routes[0].duration;
        const durationInMinutes = Math.round(durationInSeconds / 60);
        setEtaToNextStop(durationInMinutes);
      } else {
        setEtaToNextStop(null);
      }
    } catch (error) {
      console.error("Error calculating ETA:", error);
      setEtaToNextStop(null);
    }
  };

  // Helper function to load students for a specific bus
  const loadStudentsForBus = async (busId: string) => {
    try {
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('bus_id', busId);
        
      if (studentsError) {
        console.error("DriverView: Error fetching students:", studentsError);
        toast({
          title: "Error",
          description: "Failed to load student roster",
          variant: "destructive",
        });
      } else {
        const transformedStudents: Student[] = (studentsData || []).map(student => ({
          id: student.id,
          name: student.name,
          grade: student.grade || 0,
          bus_id: student.bus_id || "",
          stop_location: student.stop_location,
          status: (student.status as StudentStatus) || "Waiting",
          profile_id: student.profile_id
        }));
        console.log("DriverView: Successfully loaded students:", transformedStudents);
        setStudents(transformedStudents);
      }
    } catch (error) {
      console.error("DriverView: Error loading students:", error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive",
      });
    }
  };

  // Update ETA when location or bus stop changes
  useEffect(() => {
    if (geolocation.latitude && geolocation.longitude && selectedBus?.stop_location) {
      const busStopLocation = selectedBus.stop_location;

      if (busStopLocation.lat && busStopLocation.lng) {
        calculateEtaToNextStop(
          { lat: geolocation.latitude, lng: geolocation.longitude },
          { lat: busStopLocation.lat, lng: busStopLocation.lng }
        );
      }
    }
  }, [geolocation.latitude, geolocation.longitude, selectedBus?.stop_location]);

  // Update bus location when driver's location changes
  useEffect(() => {
    if (geolocation.latitude && geolocation.longitude && selectedBus?.id && !isDemo) {
      // Only update if we have a valid UUID (not mock data)
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(selectedBus.id);
      
      if (!isValidUUID) {
        console.log("Skipping bus location update - using mock data with invalid UUID:", selectedBus.id);
        return;
      }

      const updateBusLocation = async () => {
        try {
          const newLocation = {
            lat: geolocation.latitude,
            lng: geolocation.longitude
          };

          const { error } = await supabase
            .from('buses')
            .update({ 
              location: newLocation,
              updated_at: new Date().toISOString()
            })
            .eq('id', selectedBus.id);

          if (error) {
            console.error("Error updating bus location:", error);
            return;
          }

          // Update local state
          setSelectedBus(prev => prev ? ({
            ...prev,
            location: newLocation
          }) : null);

        } catch (error) {
          console.error("Error updating bus location:", error);
        }
      };

      // Update location immediately and then every 30 seconds
      updateBusLocation();
      const interval = setInterval(updateBusLocation, 30000);

      return () => clearInterval(interval);
    }
  }, [geolocation.latitude, geolocation.longitude, selectedBus?.id, isDemo]);

  // Show geolocation error if any
  useEffect(() => {
    if (geolocation.error) {
      toast({
        title: "Location Access Required",
        description: geolocation.error + ". Please enable location services to track the bus.",
        variant: "destructive",
      });
    }
  }, [geolocation.error]);

  // Load driver's assigned bus and students using the role profile
  useEffect(() => {
    const loadDriverBusAndStudents = async () => {
      if (profileLoading) return;
      
      try {
        setLoading(true);
        console.log("DriverView: Loading driver data for user:", user?.id);
        console.log("DriverView: Driver profile:", driverProfile);
        console.log("DriverView: Profile error:", profileError);
        
        // If there's a profile error, show it
        if (profileError) {
          console.error("DriverView: Profile error:", profileError);
          toast({
            title: "Profile Error",
            description: profileError,
            variant: "destructive",
          });
          return;
        }
        
        // If no user, use demo data
        if (!user) {
          console.log("DriverView: No authenticated user, loading demo bus from database");
          await loadDemoBus();
          return;
        }

        // If no driver profile or profile doesn't have driver role, show error
        if (!driverProfile || driverProfile.role !== 'driver') {
          console.log("DriverView: No driver profile found or user is not a driver");
          toast({
            title: "Access Denied",
            description: "You don't have driver permissions. Please contact an administrator.",
            variant: "destructive",
          });
          return;
        }

        // Check if driver has an assigned bus
        const assignedBus = driverProfile.roleProfile?.buses;
        
        if (!assignedBus) {
          console.log("DriverView: No bus assigned to driver profile:", driverProfile.id);
          toast({
            title: "No Bus Assigned",
            description: `Driver ${driverProfile.first_name} ${driverProfile.last_name} doesn't have a bus assigned yet. Please contact an administrator.`,
            variant: "destructive",
          });
          return;
        }

        console.log("DriverView: Found assigned bus:", assignedBus);

        // Transform database bus to match Bus interface
        const transformedBus: Bus = {
          id: assignedBus.id,
          number: assignedBus.number,
          name: assignedBus.name,
          route: assignedBus.route || "",
          status: (assignedBus.status as BusStatus) || "On-Time",
          location: assignedBus.location ? {
            lat: (assignedBus.location as any).lat || 30.2672,
            lng: (assignedBus.location as any).lng || -97.7431
          } : { lat: 30.2672, lng: -97.7431 },
          eta: assignedBus.eta || 0,
          driver: `${driverProfile.first_name || ''} ${driverProfile.last_name || ''}`.trim() || "Driver",
          driver_user_id: assignedBus.driver_user_id,
          stop_location: assignedBus.stop_location,
          stop_name: assignedBus.stop_name
        };
        
        console.log("DriverView: Successfully loaded bus:", transformedBus);
        setSelectedBus(transformedBus);
        setIsDemo(false);
        
        // Get students for this specific bus
        await loadStudentsForBus(assignedBus.id);
        
      } catch (error) {
        console.error("DriverView: Error loading driver bus and students:", error);
        toast({
          title: "Error", 
          description: "Failed to load bus information",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    const loadDemoBus = async () => {
      try {
        console.log("DriverView: Loading demo bus from database");
        
        // Get first available bus from database for demo
        const { data: buses, error: busError } = await supabase
          .from('buses')
          .select('*')
          .limit(1);
          
        if (busError || !buses || buses.length === 0) {
          console.error("DriverView: Error fetching demo bus:", busError);
          toast({
            title: "No Demo Data",
            description: "No buses found in database. Please create demo data first.",
            variant: "destructive",
          });
          return;
        }

        const demoBus = buses[0];
        const transformedBus: Bus = {
          id: demoBus.id,
          number: demoBus.number,
          name: demoBus.name,
          route: demoBus.route || "",
          status: (demoBus.status as BusStatus) || "On-Time",
          location: demoBus.location ? {
            lat: (demoBus.location as any).lat || 30.2672,
            lng: (demoBus.location as any).lng || -97.7431
          } : { lat: 30.2672, lng: -97.7431 },
          eta: demoBus.eta || 0,
          driver: demoBus.driver || "Demo Driver",
          driver_user_id: demoBus.driver_user_id,
          stop_location: demoBus.stop_location,
          stop_name: demoBus.stop_name
        };
        
        setSelectedBus(transformedBus);
        setIsDemo(true);
        
        await loadStudentsForBus(demoBus.id);
        
        toast({
          title: "Demo Mode",
          description: "Running in demo mode with Bus #" + demoBus.number,
        });
      } catch (error) {
        console.error("DriverView: Error loading demo bus:", error);
        toast({
          title: "Error",
          description: "Failed to load demo bus",
          variant: "destructive",
        });
      }
    };

    loadDriverBusAndStudents();
  }, [user, driverProfile, profileLoading, profileError]);

  const handleChangeBusAssignment = async (newBusId: string) => {
    if (!user || isDemo) return;

    try {
      // First, remove the current driver from their existing bus
      if (selectedBus) {
        const { error: removeError } = await supabase
          .from('buses')
          .update({ driver_user_id: null })
          .eq('id', selectedBus.id);

        if (removeError) {
          console.error("Error removing driver from current bus:", removeError);
          toast({
            title: "Error",
            description: "Failed to update bus assignment",
            variant: "destructive",
          });
          return;
        }
      }

      // Then, assign the driver to the new bus
      const { error: assignError } = await supabase
        .from('buses')
        .update({ driver_user_id: user.id })
        .eq('id', newBusId);

      if (assignError) {
        console.error("Error assigning driver to new bus:", assignError);
        toast({
          title: "Error",
          description: "Failed to update bus assignment",
          variant: "destructive",
        });
        return;
      }

      // Get the new bus data
      const { data: newBusData, error: fetchError } = await supabase
        .from('buses')
        .select('*')
        .eq('id', newBusId)
        .single();

      if (fetchError || !newBusData) {
        console.error("Error fetching new bus data:", fetchError);
        toast({
          title: "Error",
          description: "Failed to load new bus data",
          variant: "destructive",
        });
        return;
      }

      // Transform and set the new bus
      const transformedBus: Bus = {
        id: newBusData.id,
        number: newBusData.number,
        name: newBusData.name,
        route: newBusData.route || "",
        status: (newBusData.status as BusStatus) || "On-Time",
        location: newBusData.location ? {
          lat: (newBusData.location as any).lat || 30.2672,
          lng: (newBusData.location as any).lng || -97.7431
        } : { lat: 30.2672, lng: -97.7431 },
        eta: newBusData.eta || 0,
        driver: `${driverProfile?.first_name || ''} ${driverProfile?.last_name || ''}`.trim() || "Driver",
        driver_user_id: newBusData.driver_user_id,
        stop_location: newBusData.stop_location,
        stop_name: newBusData.stop_name
      };

      setSelectedBus(transformedBus);
      
      // Load students for the new bus
      await loadStudentsForBus(newBusId);
      
      // Refresh available buses list
      refetchBuses();

      toast({
        title: "Success",
        description: `Bus assignment updated to Bus #${newBusData.number}`,
      });
    } catch (error) {
      console.error("Error changing bus assignment:", error);
      toast({
        title: "Error",
        description: "Failed to update bus assignment",
        variant: "destructive",
      });
    }
  };

  const handleUpdateStudentStatus = async (studentId: string, status: StudentStatus) => {
    try {
      const { error } = await supabase
        .from('students')
        .update({ status })
        .eq('id', studentId);
        
      if (error) {
        console.error("Error updating student status:", error);
        toast({
          title: "Error",
          description: "Failed to update student status",
          variant: "destructive",
        });
        return;
      }
      
      // Update local state
      setStudents(
        students.map((student) =>
          student.id === studentId ? { ...student, status } : student
        )
      );
      
      toast({
        title: "Success",
        description: "Student status updated",
      });
    } catch (error) {
      console.error("Error updating student status:", error);
      toast({
        title: "Error",
        description: "Failed to update student status",
        variant: "destructive",
      });
    }
  };

  const handleUpdateBusStatus = async (status: BusStatus) => {
    if (!selectedBus) return;

    try {
      if (!isDemo) {
        const { error } = await supabase
          .from('buses')
          .update({ status })
          .eq('id', selectedBus.id);
          
        if (error) {
          console.error("Error updating bus status:", error);
          toast({
            title: "Error",
            description: "Failed to update bus status",
            variant: "destructive",
          });
          return;
        }
      }
      
      setSelectedBus({ ...selectedBus, status });
      
      toast({
        title: "Success",
        description: "Bus status updated",
      });
    } catch (error) {
      console.error("Error updating bus status:", error);
      toast({
        title: "Error",
        description: "Failed to update bus status", 
        variant: "destructive",
      });
    }
  };

  if (loading || profileLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg mb-2">Loading dashboard...</p>
          {profileError && (
            <p className="text-red-500 text-sm">Error: {profileError}</p>
          )}
        </div>
      </div>
    );
  }

  if (!selectedBus) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-4">No Bus Assigned</h2>
          {!user ? (
            <p className="text-gray-600 mb-4">Please log in to access the driver dashboard.</p>
          ) : !driverProfile ? (
            <p className="text-gray-600 mb-4">No driver profile found. Please contact an administrator.</p>
          ) : driverProfile.role !== 'driver' ? (
            <p className="text-gray-600 mb-4">You don't have driver permissions. Please contact an administrator.</p>
          ) : (
            <p className="text-gray-600 mb-4">
              Driver {driverProfile.first_name} {driverProfile.last_name} doesn't have a bus assigned yet. 
              Please contact an administrator to assign a bus to your profile.
            </p>
          )}
          <UserSettingsPanel />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <DriverHeader
        bus={selectedBus}
        isDemo={isDemo}
        availableBuses={availableBuses}
        isLoadingBuses={isLoadingBuses}
        geolocation={geolocation}
        onUpdateBusStatus={handleUpdateBusStatus}
        onChangeBusAssignment={handleChangeBusAssignment}
      />

      <div className="mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Route Notifications</CardTitle>
            <CardDescription>Send notifications to students and parents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4">
              <NotificationDialog
                busId={selectedBus.id}
                type="route_started"
                currentEta={selectedBus.eta}
              />
              <NotificationDialog
                busId={selectedBus.id}
                type="emergency_alert"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <StudentStatsCards students={students} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StudentList 
            students={students} 
            onUpdateStatus={handleUpdateStudentStatus} 
          />
        </div>
        
        <NavigationSidebar
          bus={selectedBus}
          students={students}
          etaToNextStop={etaToNextStop}
          geolocation={geolocation}
        />
      </div>
      
      <div className="mt-8 flex justify-end">
        <UserSettingsPanel />
      </div>
    </div>
  );
};

export default DriverView;
