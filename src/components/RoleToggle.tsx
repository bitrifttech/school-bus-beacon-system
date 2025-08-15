
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bus } from "lucide-react";

export type UserRole = "student" | "driver";

interface RoleToggleProps {
  onRoleChange: (role: UserRole) => void;
  currentRole: UserRole;
}

const RoleToggle = ({ onRoleChange, currentRole }: RoleToggleProps) => {
  return (
    <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-lg shadow-lg max-w-md mx-auto">
      <div className="bg-bus rounded-full p-4 mb-2">
        <Bus className="h-12 w-12 text-bus-foreground" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800">School Bus Beacon</h2>
      <p className="text-gray-600 text-center mb-4">
        Choose your role to continue
      </p>
      
      <div className="grid grid-cols-2 gap-4 w-full mt-2">
        <Button
          className={cn(
            "p-4 h-auto flex flex-col items-center",
            currentRole === "student" 
              ? "bg-bus text-bus-foreground hover:bg-bus-darker" 
              : "bg-gray-100 text-gray-800 hover:bg-gray-200"
          )}
          onClick={() => onRoleChange("student")}
        >
          <div className="text-2xl mb-2">👨‍🎓</div>
          <span className="font-medium">Student</span>
          <span className="text-xs mt-1">Track your bus</span>
        </Button>
        
        <Button
          className={cn(
            "p-4 h-auto flex flex-col items-center",
            currentRole === "driver" 
              ? "bg-bus text-bus-foreground hover:bg-bus-darker" 
              : "bg-gray-100 text-gray-800 hover:bg-gray-200"
          )}
          onClick={() => onRoleChange("driver")}
        >
          <Bus className="w-8 h-8 mb-2" />
          <span className="font-medium">Driver</span>
          <span className="text-xs mt-1">Manage your bus</span>
        </Button>
      </div>
    </div>
  );
};

export default RoleToggle;
