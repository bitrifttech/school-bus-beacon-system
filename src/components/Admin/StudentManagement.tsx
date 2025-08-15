
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useStudents } from "@/hooks/useStudents";
import { useBuses } from "@/hooks/useBuses";
import { StudentForm } from "@/components/forms/StudentForm";
import { StudentsTable } from "@/components/tables/StudentsTable";
import { Student } from "@/types";

export const StudentManagement = () => {
  const { students, isLoading: studentsLoading, createStudent, updateStudent, deleteStudent } = useStudents();
  const { buses, isLoading: busesLoading } = useBuses();
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    grade: "",
    bus_id: "",
    profile_id: "",
  });

  console.log("StudentManagement - Students loaded:", students?.length || 0);
  console.log("StudentManagement - Buses loaded:", buses?.length || 0);

  const resetForm = () => {
    setFormData({ name: "", grade: "", bus_id: "", profile_id: "" });
    setEditingStudent(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const studentData = {
      name: formData.name,
      grade: formData.grade ? parseInt(formData.grade) : null,
      bus_id: formData.bus_id === "none" ? null : formData.bus_id || null,
      profile_id: formData.profile_id || null,
    };

    let success = false;
    if (editingStudent) {
      success = await updateStudent(editingStudent.id, studentData);
    } else {
      success = await createStudent(studentData);
    }

    if (success) {
      resetForm();
      setIsDialogOpen(false);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      grade: student.grade?.toString() || "",
      bus_id: student.bus_id || "none",
      profile_id: student.profile_id || "",
    });
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const handleCancel = () => {
    resetForm();
    setIsDialogOpen(false);
  };

  if (studentsLoading || busesLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div>Loading students...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Student Management</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleAddNew}>
                <Plus className="h-4 w-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </DialogTitle>
              </DialogHeader>
              <StudentForm
                formData={formData}
                setFormData={setFormData}
                buses={buses}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isEditing={!!editingStudent}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <StudentsTable
          students={students}
          buses={buses}
          onEdit={handleEdit}
          onDelete={deleteStudent}
        />
      </CardContent>
    </Card>
  );
};
