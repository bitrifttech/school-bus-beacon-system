
import React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BusStatusBadge from "@/components/BusStatusBadge";
import { Bus, BusStatus } from "@/types/index";
import { CheckCircle2, Clock, XCircle, Navigation, ChevronDown } from "lucide-react";

interface AvailableBus {
  id: string;
  number: number;
  route: string | null;
  driver_user_id: string | null;
}

interface DriverHeaderProps {
  bus: Bus;
  isDemo: boolean;
  availableBuses: AvailableBus[];
  isLoadingBuses: boolean;
  geolocation: any;
  onUpdateBusStatus: (status: BusStatus) => void;
  onChangeBusAssignment: (busId: string) => void;
}

export const DriverHeader = ({
  bus,
  isDemo,
  availableBuses,
  isLoadingBuses,
  geolocation,
  onUpdateBusStatus,
  onChangeBusAssignment
}: DriverHeaderProps) => {
  return (
    <header className="mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div className="flex items-center mb-4 md:mb-0">
          <Select 
            value={bus.id} 
            onValueChange={onChangeBusAssignment}
            disabled={isLoadingBuses || isDemo}
          >
            <SelectTrigger className="w-auto h-auto p-0 border-none bg-transparent hover:bg-gray-100 rounded-full [&>svg]:hidden">
              <div className="bg-bus text-bus-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl mr-3">
                {bus.number}
              </div>
              <ChevronDown className="w-4 h-4 ml-1" />
            </SelectTrigger>
            <SelectContent>
              {availableBuses.map((availableBus) => (
                <SelectItem key={availableBus.id} value={availableBus.id}>
                  Bus #{availableBus.number} - {availableBus.route || 'No route assigned'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Bus #{bus.number} Dashboard {isDemo && "(Demo Mode)"}
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">Route: {bus.route || 'No route assigned'}</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Navigation className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-500">
                {geolocation.loading ? "Getting location..." : 
                 geolocation.error ? "Location unavailable" :
                 `Location tracked (±${Math.round(geolocation.accuracy || 0)}m accuracy)`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <BusStatusBadge 
            status={bus.status} 
            className="text-sm px-3 py-1"
          />
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              className={bus.status === "On-Time" ? "bg-status-onTime text-white hover:bg-status-onTime/90" : ""}
              onClick={() => onUpdateBusStatus("On-Time")}
            >
              <CheckCircle2 className="w-4 h-4 mr-1" />
              On-Time
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={bus.status === "Delayed" ? "bg-status-delayed text-white hover:bg-status-delayed/90" : ""}
              onClick={() => onUpdateBusStatus("Delayed")}
            >
              <Clock className="w-4 h-4 mr-1" />
              Delayed
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={bus.status === "Cancelled" ? "bg-status-cancelled text-white hover:bg-status-cancelled/90" : ""}
              onClick={() => onUpdateBusStatus("Cancelled")}
            >
              <XCircle className="w-4 h-4 mr-1" />
              Cancelled
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
