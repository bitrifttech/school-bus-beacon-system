
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/use-toast";
import { ChevronDown } from "lucide-react";

interface Child {
  id: string;
  name: string;
}

interface ChildSelectorProps {
  currentChild: Child | null;
  onChildChange: (child: Child) => void;
}

export const ChildSelector: React.FC<ChildSelectorProps> = ({ currentChild, onChildChange }) => {
  const { user } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchChildren = async () => {
      if (!user) return;

      try {
        // First get children linked to this parent through parent_child_relationships
        const { data: relationships, error } = await supabase
          .from('parent_child_relationships')
          .select(`
            child_id,
            child:profiles!parent_child_relationships_child_id_fkey(first_name, last_name)
          `)
          .eq('parent_id', user.id);

        if (error) throw error;

        const childrenFromRelationships = (relationships || []).map((rel: any) => ({
          id: rel.child_id,
          name: `${rel.child?.first_name || ""} ${rel.child?.last_name || ""}`.trim() || "Unknown Child"
        }));

        // Also check for students linked through profile_id where the user has a student role
        const { data: studentRecords, error: studentError } = await supabase
          .from('students')
          .select('id, name, profile_id')
          .eq('profile_id', user.id);

        if (studentError) {
          console.error('Error fetching student records:', studentError);
        }

        const childrenFromStudentRecords = (studentRecords || []).map(student => ({
          id: student.id,
          name: student.name
        }));

        // Also check for children linked through user metadata
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        const metadataChildren = [];
        
        if (currentUser?.user_metadata?.child_id && currentUser?.user_metadata?.child_name) {
          metadataChildren.push({
            id: currentUser.user_metadata.child_id,
            name: currentUser.user_metadata.child_name
          });
        }

        // Combine and deduplicate children
        const allChildren = [...childrenFromRelationships, ...childrenFromStudentRecords, ...metadataChildren];
        const uniqueChildren = allChildren.filter((child, index, self) => 
          index === self.findIndex(c => c.id === child.id)
        );

        setChildren(uniqueChildren);

        // If no current child is selected and we have children, select the first one
        if (!currentChild && uniqueChildren.length > 0) {
          onChildChange(uniqueChildren[0]);
        }
      } catch (error: any) {
        console.error("Error fetching children:", error);
        toast({
          title: "Error",
          description: "Failed to load children information",
          variant: "destructive",
        });
      }
    };

    fetchChildren();
  }, [user, currentChild, onChildChange]);

  if (children.length <= 1) {
    return (
      <div className="text-lg font-semibold text-gray-900">
        {currentChild?.name || "Loading..."}
      </div>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="p-0 h-auto font-semibold text-lg text-gray-900 hover:bg-gray-100 flex items-center gap-1"
      >
        {currentChild?.name || "Select Child"}
        <ChevronDown className="h-4 w-4" />
      </Button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 min-w-[200px]">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => {
                onChildChange(child);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${
                currentChild?.id === child.id ? 'bg-blue-50 text-blue-600' : ''
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
