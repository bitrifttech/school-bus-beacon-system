import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Profile } from "@/utils/profileUtils";

interface BusFormData {
  number: string;
  name: string;
  route: string;
  driver_user_id: string;
  stop_name: string;
  stop_lat: string;
  stop_lng: string;
}

interface BusFormProps {
  formData: BusFormData;
  setFormData: (data: BusFormData) => void;
  drivers: Profile[];
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isEditing: boolean;
}

export const BusForm = ({ formData, setFormData, drivers, onSubmit, onCancel, isEditing }: BusFormProps) => {
  const getProfileName = (profile: Profile) => {
    const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim();
    return fullName || "Unknown Driver";
  };

  const handleDriverChange = (value: string) => {
    const driverValue = value === "no-driver" ? "" : value;
    setFormData({ ...formData, driver_user_id: driverValue });
  };

  console.log("BusForm: Rendering with drivers:", drivers.length, drivers);

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="number">Bus Number *</Label>
        <Input
          id="number"
          type="number"
          value={formData.number}
          onChange={(e) => setFormData({ ...formData, number: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="name">Bus Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="route">Route</Label>
        <Input
          id="route"
          value={formData.route}
          onChange={(e) => setFormData({ ...formData, route: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="driver">Driver ({drivers.length} available)</Label>
        <Select 
          value={formData.driver_user_id || "no-driver"} 
          onValueChange={handleDriverChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a driver (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="no-driver">No driver assigned</SelectItem>
            {drivers.length === 0 ? (
              <SelectItem value="loading" disabled>No drivers found in database</SelectItem>
            ) : (
              drivers.map((driver) => (
                <SelectItem key={driver.id} value={driver.id}>
                  {getProfileName(driver)} (ID: {driver.id.slice(0, 8)})
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {drivers.length === 0 && (
          <p className="text-sm text-muted-foreground mt-1">
            No drivers found. Please ensure there are profiles with role "driver" in the database.
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="stop_name">Stop Name</Label>
        <Input
          id="stop_name"
          value={formData.stop_name}
          onChange={(e) => setFormData({ ...formData, stop_name: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="stop_lat">Stop Latitude</Label>
          <Input
            id="stop_lat"
            type="number"
            step="any"
            value={formData.stop_lat}
            onChange={(e) => setFormData({ ...formData, stop_lat: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="stop_lng">Stop Longitude</Label>
          <Input
            id="stop_lng"
            type="number"
            step="any"
            value={formData.stop_lng}
            onChange={(e) => setFormData({ ...formData, stop_lng: e.target.value })}
          />
        </div>
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {isEditing ? "Update" : "Create"} Bus
        </Button>
      </div>
    </form>
  );
};
