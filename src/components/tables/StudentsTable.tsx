
import React from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { Student, Bus } from "@/types";

interface StudentsTableProps {
  students: Student[];
  buses: Bus[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

export const StudentsTable: React.FC<StudentsTableProps> = ({
  students,
  buses,
  onEdit,
  onDelete,
}) => {
  const getBusDisplay = (busId: string | null) => {
    if (!busId) return "-";
    const bus = buses.find(b => b.id === busId);
    return bus ? `#${bus.number} ${bus.name || ""}`.trim() : "-";
  };

  const handleDelete = (id: string, studentName: string) => {
    if (confirm(`Are you sure you want to delete ${studentName}?`)) {
      onDelete(id);
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Grade</TableHead>
          <TableHead>Assigned Bus</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Profile Link</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student) => (
          <TableRow key={student.id}>
            <TableCell className="font-medium">{student.name}</TableCell>
            <TableCell>{student.grade || "-"}</TableCell>
            <TableCell>{getBusDisplay(student.bus_id)}</TableCell>
            <TableCell>{student.status || "Waiting"}</TableCell>
            <TableCell>
              {student.profile_id ? (
                <span className="text-green-600 text-sm">✓ Linked</span>
              ) : (
                <span className="text-gray-400 text-sm">Not linked</span>
              )}
            </TableCell>
            <TableCell>
              <div className="flex space-x-2">
                <Button size="sm" variant="outline" onClick={() => onEdit(student)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  onClick={() => handleDelete(student.id, student.name)}
                >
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
