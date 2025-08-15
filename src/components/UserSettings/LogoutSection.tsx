
import React from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";

interface LogoutSectionProps {
  onClose: () => void;
}

export const LogoutSection: React.FC<LogoutSectionProps> = ({ onClose }) => {
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    try {
      console.log("Starting logout process...");
      
      // Clear local state immediately
      onClose();
      
      // Navigate to auth page immediately, before attempting logout
      navigate("/auth", { replace: true });
      
      // Clear any local storage auth data
      localStorage.removeItem('supabase.auth.token');
      
      // Attempt to sign out - don't wait for it or handle errors
      supabase.auth.signOut().catch(error => {
        console.log("Logout error (ignored):", error);
      });
      
      toast({
        title: "Signed out",
        description: "You have been signed out",
      });
      
    } catch (error: any) {
      console.error("Error during logout:", error);
      
      // Force navigation even if logout fails
      navigate("/auth", { replace: true });
      
      toast({
        title: "Signed out",
        description: "You have been signed out",
      });
    }
  };
  
  return (
    <div>
      <h3 className="font-medium mb-2">Account</h3>
      <div className="flex flex-col space-y-2">
        <Button 
          onClick={handleLogout}
          variant="destructive"
        >
          Sign Out
        </Button>
        <Button 
          onClick={onClose}
          variant="outline"
        >
          Close
        </Button>
      </div>
    </div>
  );
};
