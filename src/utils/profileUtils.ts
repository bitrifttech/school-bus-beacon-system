
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { UserRole } from "@/types";

export interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: string;
}

export const fetchProfilesByRole = async (role: UserRole): Promise<Profile[]> => {
  try {
    console.log(`ProfileUtils: Fetching profiles with role '${role}'...`);
    
    const { data, error } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, role")
      .eq("role", role)
      .order("first_name", { ascending: true });

    console.log(`ProfileUtils: Query result for role '${role}':`, {
      data,
      error,
      count: data?.length || 0
    });

    if (error) {
      console.error(`ProfileUtils: Error fetching ${role}s:`, error);
      throw error;
    }

    const profiles = data || [];
    console.log(`ProfileUtils: Successfully fetched ${profiles.length} ${role}(s)`);
    
    return profiles;
  } catch (error: any) {
    console.error(`ProfileUtils: Exception fetching ${role}s:`, error);
    toast({
      title: "Error",
      description: `Failed to load ${role}s: ${error.message}`,
      variant: "destructive",
    });
    return [];
  }
};

export const ensureTestProfiles = async (): Promise<void> => {
  try {
    console.log("ProfileUtils: Checking if test profiles need to be created...");
    
    // Check if any profiles exist with the required roles
    const drivers = await fetchProfilesByRole("driver");
    const parents = await fetchProfilesByRole("parent");
    const students = await fetchProfilesByRole("student");
    
    const testProfiles = [];
    
    if (drivers.length === 0) {
      testProfiles.push(
        { first_name: "John", last_name: "Driver", role: "driver" },
        { first_name: "Jane", last_name: "Driver", role: "driver" }
      );
    }
    
    if (parents.length === 0) {
      testProfiles.push(
        { first_name: "Mike", last_name: "Parent", role: "parent" },
        { first_name: "Sarah", last_name: "Parent", role: "parent" }
      );
    }
    
    if (students.length === 0) {
      testProfiles.push(
        { first_name: "Alice", last_name: "Student", role: "student" },
        { first_name: "Bob", last_name: "Student", role: "student" },
        { first_name: "Charlie", last_name: "Student", role: "student" }
      );
    }
    
    if (testProfiles.length > 0) {
      console.log("ProfileUtils: Creating test profiles:", testProfiles);
      
      const { data, error } = await supabase
        .from("profiles")
        .insert(testProfiles)
        .select();
      
      if (error) {
        console.error("ProfileUtils: Error creating test profiles:", error);
        throw error;
      }
      
      console.log("ProfileUtils: Successfully created test profiles:", data);
      
      toast({
        title: "Test Data Created",
        description: `Created ${testProfiles.length} test profiles for development`,
      });
    } else {
      console.log("ProfileUtils: Test profiles already exist");
    }
  } catch (error: any) {
    console.error("ProfileUtils: Exception creating test profiles:", error);
    toast({
      title: "Error",
      description: `Failed to create test profiles: ${error.message}`,
      variant: "destructive",
    });
  }
};
