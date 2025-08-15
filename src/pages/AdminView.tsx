
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusManagement } from "@/components/Admin/BusManagement";
import { StudentManagement } from "@/components/Admin/StudentManagement";
import { ParentStudentManagement } from "@/components/Admin/ParentStudentManagement";
import { UserManagement } from "@/components/Admin/UserManagement";
import { Bus, Users, UserPlus, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Alert, AlertDescription } from "@/components/ui/alert";
import UserSettingsPanel from "@/components/UserSettings/UserSettingsPanel";
import { AdminHeader } from "@/components/Admin/AdminHeader";

const AdminView = () => {
  const { profile, loading } = useAuth();
  const [showSettings, setShowSettings] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertDescription>
            Access denied. Admin role required.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <AdminHeader onSettingsClick={() => setShowSettings(!showSettings)} />

        <Tabs defaultValue="buses" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="buses" className="flex items-center gap-2">
              <Bus className="h-4 w-4" />
              Bus Management
            </TabsTrigger>
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Student Management
            </TabsTrigger>
            <TabsTrigger value="parents" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Parent-Student Links
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              User Management
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buses">
            <BusManagement />
          </TabsContent>

          <TabsContent value="students">
            <StudentManagement />
          </TabsContent>

          <TabsContent value="parents">
            <ParentStudentManagement />
          </TabsContent>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>
        </Tabs>
      </div>
      
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <CardContent className="p-0">
              <UserSettingsPanel onClose={() => setShowSettings(false)} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminView;
