
import React from "react";
import { ProfileSection } from "@/components/UserSettings/ProfileSection";
import { BusAssignmentSection } from "@/components/UserSettings/BusAssignmentSection";
import { LogoutSection } from "@/components/UserSettings/LogoutSection";
import { useAuth } from "@/hooks/useAuth";
import { Bus } from "@/types";

interface UserSettingsPanelProps {
  onClose?: () => void;
}

const UserSettingsPanel = ({ onClose = () => {} }: UserSettingsPanelProps) => {
  const { user, profile } = useAuth();

  if (!user || !profile) {
    return (
      <div className="p-4">
        <div className="text-center py-4 text-gray-500">
          Please log in to access settings.
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">User Settings</h2>
      </div>
      <div className="space-y-6">
        <ProfileSection user={user} profile={profile} />
        
        <BusAssignmentSection userId={user.id} userRole={profile.role} />
        
        <LogoutSection onClose={onClose} />
      </div>
    </div>
  );
};

export default UserSettingsPanel;
