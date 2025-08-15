
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Student, Bus } from "@/types";

interface StudentFormProps {
  formData: {
    name: string;
    grade: string;
    bus_id: string;
    profile_id?: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<{
    name: string;
    grade: string;
    bus_id: string;
    profile_id?: string;
  }>>;
  buses: Bus[];
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isEditing: boolean;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  formData,
  setFormData,
  buses,
  onSubmit,
  onCancel,
  isEditing,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Student Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>
      <div>
        <Label htmlFor="grade">Grade</Label>
        <Input
          id="grade"
          type="number"
          min="1"
          max="12"
          value={formData.grade}
          onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="bus">Assigned Bus</Label>
        <Select value={formData.bus_id} onValueChange={(value) => setFormData({ ...formData, bus_id: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select a bus" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No bus assigned</SelectItem>
            {buses.map((bus) => (
              <SelectItem key={bus.id} value={bus.id}>
                Bus #{bus.number} {bus.name ? `- ${bus.name}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {isEditing ? "Update" : "Create"} Student
        </Button>
      </div>
    </form>
  );
};
