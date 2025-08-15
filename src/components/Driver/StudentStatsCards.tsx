
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CheckCircle2, XCircle, Clock } from "lucide-react";
import { StudentStatus } from "@/types/index";

interface Student {
  id: string;
  name: string;
  grade: number;
  bus_id: string;
  stop_location: any;
  status: StudentStatus;
  profile_id: string | null;
}

interface StudentStatsCardsProps {
  students: Student[];
}

export const StudentStatsCards = ({ students }: StudentStatsCardsProps) => {
  const totalStudents = students.length;
  const onBoardCount = students.filter(s => s.status === "On-Board").length;
  const missingCount = students.filter(s => s.status === "Missing").length;
  const waitingCount = students.filter(s => s.status === "Waiting").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">Total Students</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center">
            <Users className="h-5 w-5 text-gray-700 mr-2" />
            <div className="text-2xl font-bold">{totalStudents}</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">On Board</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center">
            <CheckCircle2 className="h-5 w-5 text-status-onBoard mr-2" />
            <div className="text-2xl font-bold">{onBoardCount}</div>
            <div className="text-sm text-gray-500 ml-2">
              ({totalStudents > 0 ? Math.round((onBoardCount / totalStudents) * 100) : 0}%)
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">Missing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center">
            <XCircle className="h-5 w-5 text-status-missing mr-2" />
            <div className="text-2xl font-bold">{missingCount}</div>
            <div className="text-sm text-gray-500 ml-2">
              ({totalStudents > 0 ? Math.round((missingCount / totalStudents) * 100) : 0}%)
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-gray-500">Waiting</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center">
            <Clock className="h-5 w-5 text-gray-400 mr-2" />
            <div className="text-2xl font-bold">{waitingCount}</div>
            <div className="text-sm text-gray-500 ml-2">
              ({totalStudents > 0 ? Math.round((waitingCount / totalStudents) * 100) : 0}%)
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
