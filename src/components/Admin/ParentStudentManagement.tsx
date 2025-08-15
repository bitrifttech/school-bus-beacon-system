import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Plus, Trash2, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { fetchProfilesByRole, ensureTestProfiles, Profile } from "@/utils/profileUtils";

interface ParentChildRelationship {
  id: string;
  parent_id: string;
  child_id: string;
  parent_name: string;
  child_name: string;
}

export const ParentStudentManagement = () => {
  const [relationships, setRelationships] = useState<ParentChildRelationship[]>([]);
  const [allParents, setAllParents] = useState<Profile[]>([]);
  const [allStudents, setAllStudents] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    parent_id: "",
    child_id: "",
  });

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    await ensureTestProfiles();
    await fetchRelationships();
    await fetchAllProfiles();
  };

  const fetchRelationships = async () => {
    try {
      const { data, error } = await supabase
        .from("parent_child_relationships")
        .select(`
          id,
          parent_id,
          child_id,
          parent:profiles!parent_child_relationships_parent_id_fkey(first_name, last_name),
          child:profiles!parent_child_relationships_child_id_fkey(first_name, last_name)
        `);

      if (error) throw error;

      const formattedData = (data || []).map((rel: any) => ({
        id: rel.id,
        parent_id: rel.parent_id,
        child_id: rel.child_id,
        parent_name: `${rel.parent?.first_name || ""} ${rel.parent?.last_name || ""}`.trim() || "Unknown",
        child_name: `${rel.child?.first_name || ""} ${rel.child?.last_name || ""}`.trim() || "Unknown",
      }));

      setRelationships(formattedData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllProfiles = async () => {
    console.log("ParentStudentManagement: Starting to fetch all profiles...");
    
    const parents = await fetchProfilesByRole("parent");
    const students = await fetchProfilesByRole("student");
    
    setAllParents(parents);
    setAllStudents(students);
    
    console.log("ParentStudentManagement: Final parents set:", parents);
    console.log("ParentStudentManagement: Final students set:", students);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.parent_id || !formData.child_id) {
      toast({
        title: "Error",
        description: "Please select both parent and student",
        variant: "destructive",
      });
      return;
    }

    // Check if relationship already exists
    const existingRelationship = relationships.find(
      rel => rel.parent_id === formData.parent_id && rel.child_id === formData.child_id
    );

    if (existingRelationship) {
      toast({
        title: "Error",
        description: "This parent-student relationship already exists",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from("parent_child_relationships")
        .insert({
          parent_id: formData.parent_id,
          child_id: formData.child_id,
        });
      
      if (error) throw error;
      
      toast({ title: "Success", description: "Parent-student relationship created successfully" });
      setFormData({ parent_id: "", child_id: "" });
      setIsDialogOpen(false);
      fetchRelationships();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this parent-student relationship?")) return;

    try {
      const { error } = await supabase
        .from("parent_child_relationships")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast({ title: "Success", description: "Relationship removed successfully" });
      fetchRelationships();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getProfileName = (profile: Profile) => {
    return `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || "Unknown User";
  };

  if (isLoading) {
    return <div>Loading relationships...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Parent-Student Relationships
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setFormData({ parent_id: "", child_id: "" })}>
                <Plus className="h-4 w-4 mr-2" />
                Link Parent & Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Parent-Student Relationship</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Parent ({allParents.length} available)</label>
                  <Select value={formData.parent_id} onValueChange={(value) => setFormData({ ...formData, parent_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a parent" />
                    </SelectTrigger>
                    <SelectContent>
                      {allParents.length > 0 ? (
                        allParents.map((parent) => (
                          <SelectItem key={parent.id} value={parent.id}>
                            {getProfileName(parent)}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-parents" disabled>No parents found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Select Student ({allStudents.length} available)</label>
                  <Select value={formData.child_id} onValueChange={(value) => setFormData({ ...formData, child_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {allStudents.length > 0 ? (
                        allStudents.map((student) => (
                          <SelectItem key={student.id} value={student.id}>
                            {getProfileName(student)}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-students" disabled>No students found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create Relationship</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {relationships.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No parent-student relationships found. Create the first relationship to get started.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parent</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {relationships.map((relationship) => (
                <TableRow key={relationship.id}>
                  <TableCell className="font-medium">{relationship.parent_name}</TableCell>
                  <TableCell>{relationship.child_name}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(relationship.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
