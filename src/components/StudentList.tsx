
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { Student, StudentStatus } from "@/types";
import BusStatusBadge from "./BusStatusBadge";

interface StudentListProps {
  students: Student[];
  onUpdateStatus: (studentId: string, status: StudentStatus) => void;
}

const StudentList = ({ students, onUpdateStatus }: StudentListProps) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggleExpand = (studentId: string) => {
    setExpanded(expanded === studentId ? null : studentId);
  };

  const handleStatusToggle = (studentId: string, status: StudentStatus, currentStatus: StudentStatus) => {
    // If clicking on the same status, reset to "Waiting"
    if (currentStatus === status) {
      onUpdateStatus(studentId, "Waiting");
    } else {
      onUpdateStatus(studentId, status);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Student Roster</h3>
        <p className="text-sm text-gray-500 mt-1">
          {students.length} students assigned to this bus
        </p>
      </div>
      <ul className="divide-y divide-gray-200">
        {students.map((student) => (
          <li key={student.id} className="px-4 py-3">
            <div 
              className="flex items-center justify-between cursor-pointer"
              onClick={() => toggleExpand(student.id)}
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-700 font-medium">
                    {student.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">{student.name}</p>
                  <p className="text-xs text-gray-500">Grade {student.grade}</p>
                </div>
              </div>
              <BusStatusBadge status={student.status as StudentStatus} />
            </div>
            
            {expanded === student.id && (
              <div className="mt-3 pl-13 ml-10 border-l-2 border-gray-200 pl-3">
                <div className="flex space-x-2 mt-2">
                  <Button
                    size="sm"
                    variant={student.status === "On-Board" ? "default" : "outline"}
                    className={student.status === "On-Board" ? "bg-status-onBoard hover:bg-status-onBoard/90" : ""}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatusToggle(student.id, "On-Board", student.status as StudentStatus);
                    }}
                  >
                    <Check className="h-4 w-4 mr-1" /> On-Board
                  </Button>
                  <Button
                    size="sm"
                    variant={student.status === "Missing" ? "default" : "outline"}
                    className={student.status === "Missing" ? "bg-status-missing hover:bg-status-missing/90" : ""}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStatusToggle(student.id, "Missing", student.status as StudentStatus);
                    }}
                  >
                    <X className="h-4 w-4 mr-1" /> Missing
                  </Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StudentList;
