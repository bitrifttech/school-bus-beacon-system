
import React from "react";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";

interface AdminHeaderProps {
  onSettingsClick: () => void;
}

export const AdminHeader = ({ onSettingsClick }: AdminHeaderProps) => {
  return (
    <div className="mb-6 flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage buses, students, and parent relationships</p>
      </div>
      <Button 
        variant="outline"
        size="sm"
        className="flex items-center gap-2"
        onClick={onSettingsClick}
      >
        <Settings className="w-4 h-4" />
        Settings
      </Button>
    </div>
  );
};
