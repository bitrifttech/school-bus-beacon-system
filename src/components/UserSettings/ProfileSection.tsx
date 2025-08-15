
import React from "react";
import { User } from "@supabase/supabase-js";
import { Profile } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Clipboard, Check } from "lucide-react";
import { useState } from "react";
import { useRoleProfile } from "@/hooks/useRoleProfile";

interface ProfileSectionProps {
  user: User;
  profile: Profile;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ user, profile }) => {
  const [copied, setCopied] = useState(false);
  const childId = user.id.substring(0, 8);
  
  const { roleProfile, isLoading } = useRoleProfile(user.id, profile.role);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(childId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderRoleSpecificInfo = () => {
    if (isLoading) return <div className="text-sm text-gray-500">Loading role data...</div>;
    
    if (!roleProfile?.roleProfile) return null;

    const roleData = roleProfile.roleProfile;

    switch (profile.role) {
      case 'driver':
        return (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Driver Information</h4>
            <div className="space-y-1 text-sm">
              {roleData.buses && (
                <div><span className="font-semibold">Assigned Bus:</span> Bus #{roleData.buses.number}</div>
              )}
            </div>
          </div>
        );
        
      case 'student':
        return (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Student Information</h4>
            <div className="space-y-1 text-sm">
              {roleData.students && (
                <>
                  <div><span className="font-semibold">Grade:</span> {roleData.students.grade || 'Not set'}</div>
                  <div><span className="font-semibold">Student Record:</span> {roleData.students.name}</div>
                </>
              )}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div>
      <h3 className="font-medium mb-2">Profile Information</h3>
      <div className="space-y-2 text-sm">
        <div>
          <span className="font-semibold">Email:</span> {user.email}
        </div>
        <div>
          <span className="font-semibold">Name:</span>{" "}
          {profile.first_name} {profile.last_name}
        </div>
        <div>
          <span className="font-semibold">Role:</span>{" "}
          {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
        </div>
        
        {profile.role === "student" && (
          <div className="pt-2">
            <span className="font-semibold">Child ID:</span>{" "}
            <span className="bg-gray-100 px-2 py-1 rounded font-mono">{childId}</span>
            <Button 
              variant="outline" 
              size="icon" 
              className="ml-2 h-7 w-7" 
              onClick={copyToClipboard}
              title={copied ? "Copied!" : "Copy to clipboard"}
            >
              {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
            </Button>
            <div className="mt-1 text-xs text-gray-500">
              Parents need this ID to link to your account during signup
            </div>
          </div>
        )}
        
        {renderRoleSpecificInfo()}
      </div>
    </div>
  );
};
