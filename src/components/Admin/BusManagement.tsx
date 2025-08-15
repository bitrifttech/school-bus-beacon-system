import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BusForm } from "./BusForm";
import { BusTable } from "./BusTable";
import { fetchProfilesByRole, ensureTestProfiles, Profile } from "@/utils/profileUtils";

interface Bus {
  id: string;
  number: number;
  name: string | null;
  route: string | null;
  status: string | null;
  driver: string | null;
  driver_user_id: string | null;
  stop_name: string | null;
  stop_location: any;
  location: any;
}

export const BusManagement = () => {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [drivers, setDrivers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    number: "",
    name: "",
    route: "",
    driver_user_id: "",
    stop_name: "",
    stop_lat: "",
    stop_lng: "",
  });

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    await ensureTestProfiles();
    await fetchBuses();
    await fetchDrivers();
  };

  const fetchDrivers = async () => {
    console.log("BusManagement: Starting to fetch drivers...");
    const driverProfiles = await fetchProfilesByRole("driver");
    setDrivers(driverProfiles);
    console.log("BusManagement: Final drivers set:", driverProfiles);
  };

  const fetchBuses = async () => {
    try {
      console.log("BusManagement: Fetching buses...");
      const { data, error } = await supabase
        .from("buses")
        .select("*")
        .order("number");

      if (error) {
        console.error("BusManagement: Error fetching buses:", error);
        toast({
          title: "Error",
          description: "Failed to load buses: " + error.message,
          variant: "destructive",
        });
        setBuses([]);
      } else {
        console.log("BusManagement: Successfully fetched buses:", data?.length || 0);
        setBuses(data || []);
      }
    } catch (error: any) {
      console.error("BusManagement: Exception fetching buses:", error);
      toast({
        title: "Error",
        description: "Exception loading buses: " + error.message,
        variant: "destructive",
      });
      setBuses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const busData = {
      number: parseInt(formData.number),
      name: formData.name || null,
      route: formData.route || null,
      driver_user_id: formData.driver_user_id || null,
      stop_name: formData.stop_name || null,
      stop_location: formData.stop_lat && formData.stop_lng ? {
        lat: parseFloat(formData.stop_lat),
        lng: parseFloat(formData.stop_lng),
        name: formData.stop_name
      } : null,
    };

    try {
      if (editingBus) {
        const { error } = await supabase
          .from("buses")
          .update(busData)
          .eq("id", editingBus.id);
        
        if (error) throw error;
        toast({ title: "Success", description: "Bus updated successfully" });
      } else {
        const { error } = await supabase
          .from("buses")
          .insert(busData);
        
        if (error) throw error;
        toast({ title: "Success", description: "Bus created successfully" });
      }

      resetForm();
      fetchBuses();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      number: "",
      name: "",
      route: "",
      driver_user_id: "",
      stop_name: "",
      stop_lat: "",
      stop_lng: "",
    });
    setEditingBus(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus);
    setFormData({
      number: bus.number.toString(),
      name: bus.name || "",
      route: bus.route || "",
      driver_user_id: bus.driver_user_id || "",
      stop_name: bus.stop_name || "",
      stop_lat: bus.stop_location?.lat?.toString() || "",
      stop_lng: bus.stop_location?.lng?.toString() || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this bus?")) return;

    try {
      const { error } = await supabase
        .from("buses")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast({ title: "Success", description: "Bus deleted successfully" });
      fetchBuses();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bus Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div>Loading buses...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Bus Management</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Bus
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingBus ? "Edit Bus" : "Add New Bus"}</DialogTitle>
              </DialogHeader>
              <BusForm
                formData={formData}
                setFormData={setFormData}
                drivers={drivers}
                onSubmit={handleSubmit}
                onCancel={resetForm}
                isEditing={!!editingBus}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <BusTable
          buses={buses}
          drivers={drivers}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </CardContent>
    </Card>
  );
};
