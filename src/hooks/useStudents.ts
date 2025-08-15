
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Student, StudentStatus } from "@/types";

// Type for database insert/update operations
interface StudentInsert {
  name: string;
  grade?: number | null;
  bus_id?: string | null;
  status?: string | null;
  stop_location?: any;
  profile_id?: string | null;
}

interface StudentUpdate {
  name?: string;
  grade?: number | null;
  bus_id?: string | null;
  status?: string | null;
  stop_location?: any;
  profile_id?: string | null;
}

export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("name");

      if (error) throw error;
      
      // Cast the data to proper types
      const typedStudents: Student[] = (data || []).map(student => ({
        ...student,
        status: student.status as StudentStatus || "Waiting"
      }));
      
      setStudents(typedStudents);
    } catch (error: any) {
      console.error("Error fetching students:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createStudent = async (studentData: Partial<Student>) => {
    try {
      // Convert to database format
      const insertData: StudentInsert = {
        name: studentData.name!,
        grade: studentData.grade || null,
        bus_id: studentData.bus_id || null,
        status: studentData.status || "Waiting",
        stop_location: studentData.stop_location || null,
        profile_id: studentData.profile_id || null,
      };

      const { error } = await supabase
        .from("students")
        .insert(insertData);
      
      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Student created successfully" 
      });
      
      await fetchStudents();
      return true;
    } catch (error: any) {
      console.error("Error creating student:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  const updateStudent = async (id: string, studentData: Partial<Student>) => {
    try {
      // Convert to database format
      const updateData: StudentUpdate = {
        ...(studentData.name !== undefined && { name: studentData.name }),
        ...(studentData.grade !== undefined && { grade: studentData.grade }),
        ...(studentData.bus_id !== undefined && { bus_id: studentData.bus_id }),
        ...(studentData.status !== undefined && { status: studentData.status }),
        ...(studentData.stop_location !== undefined && { stop_location: studentData.stop_location }),
        ...(studentData.profile_id !== undefined && { profile_id: studentData.profile_id }),
      };

      const { error } = await supabase
        .from("students")
        .update(updateData)
        .eq("id", id);
      
      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Student updated successfully" 
      });
      
      await fetchStudents();
      return true;
    } catch (error: any) {
      console.error("Error updating student:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteStudent = async (id: string) => {
    try {
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      toast({ 
        title: "Success", 
        description: "Student deleted successfully" 
      });
      
      await fetchStudents();
      return true;
    } catch (error: any) {
      console.error("Error deleting student:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return {
    students,
    isLoading,
    fetchStudents,
    createStudent,
    updateStudent,
    deleteStudent,
  };
};
