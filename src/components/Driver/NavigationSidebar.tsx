
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, MapPin, Users } from "lucide-react";
import { Bus, StudentStatus } from "@/types/index";
import MiniMap from "@/components/MiniMap";

interface Student {
  id: string;
  name: string;
  grade: number;
  bus_id: string;
  stop_location: any;
  status: StudentStatus;
  profile_id: string | null;
}

interface NavigationSidebarProps {
  bus: Bus;
  students: Student[];
  etaToNextStop: number | null;
  geolocation: any;
}

export const NavigationSidebar = ({ bus, students, etaToNextStop, geolocation }: NavigationSidebarProps) => {
  const nextWaitingStudent = students.find(s => s.status === "Waiting");
  
  // Use the bus's stop_location instead of student locations
  const nextStop = bus.stop_location || {
    lat: 30.2672,
    lng: -97.7431,
    name: bus.stop_name || "Next Stop"
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Next Stop Navigation</CardTitle>
          <CardDescription>
            {bus.stop_name 
              ? `Route to ${bus.stop_name}` 
              : "Route to next stop area"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <MiniMap 
              bus={bus} 
              nextStopLocation={nextStop}
            />
          </div>
          {bus.stop_name && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-900">
                Next Stop: {bus.stop_name}
              </p>
              <p className="text-xs text-gray-600">
                Bus route stop location
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Route Information</CardTitle>
          <CardDescription>Current trip details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start space-x-3">
            <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="font-medium text-gray-700">Current Route</p>
              <p className="text-gray-600">{bus.route}</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Clock className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="font-medium text-gray-700">Estimated Time</p>
              <p className="text-gray-600">
                {etaToNextStop !== null 
                  ? `${etaToNextStop} minutes to next stop`
                  : geolocation.loading 
                    ? "Calculating..."
                    : "Unable to calculate ETA"
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <Users className="h-5 w-5 text-gray-500 mt-0.5" />
            <div>
              <p className="font-medium text-gray-700">Driver</p>
              <p className="text-gray-600">{bus.driver}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
