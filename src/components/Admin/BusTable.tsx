
import React from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2, MapPin } from "lucide-react";
import BusStatusBadge from "@/components/BusStatusBadge";

interface Bus {
  id: string;
  number: number;
  name: string | null;
  route: string | null;
  status: string | null;
  driver: string | null;
  driver_user_id: string | null;
  stop_name: string | null;
  stop_location: any;
  location: any;
}

interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
}

interface BusTableProps {
  buses: Bus[];
  drivers: Profile[];
  onEdit: (bus: Bus) => void;
  onDelete: (id: string) => void;
}

export const BusTable = ({ buses, drivers, onEdit, onDelete }: BusTableProps) => {
  const getDriverName = (driverUserId: string | null) => {
    if (!driverUserId) return "-";
    const driver = drivers.find(d => d.id === driverUserId);
    if (!driver) return "-";
    return `${driver.first_name || ""} ${driver.last_name || ""}`.trim() || "Unknown Driver";
  };

  if (buses.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        No buses found. Create your first bus to get started.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Bus #</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Route</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Driver</TableHead>
          <TableHead>Stop</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {buses.map((bus) => (
          <TableRow key={bus.id}>
            <TableCell className="font-medium">#{bus.number}</TableCell>
            <TableCell>{bus.name || "-"}</TableCell>
            <TableCell>{bus.route || "-"}</TableCell>
            <TableCell>
              <BusStatusBadge 
                status={bus.status as any || "On-Time"} 
                className="text-xs"
              />
            </TableCell>
            <TableCell>{getDriverName(bus.driver_user_id)}</TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-gray-400" />
                {bus.stop_name || "-"}
              </div>
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => onEdit(bus)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => onDelete(bus.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
