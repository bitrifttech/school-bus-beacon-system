
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { Play, AlertTriangle } from "lucide-react";

interface NotificationDialogProps {
  busId: string;
  type: "route_started" | "emergency_alert";
  currentEta?: number;
}

const NotificationDialog: React.FC<NotificationDialogProps> = ({ 
  busId, 
  type, 
  currentEta = 0 
}) => {
  const [open, setOpen] = useState(false);
  const [eta, setEta] = useState(currentEta);
  const [loading, setLoading] = useState(false);

  const handleSendNotification = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('send-notification', {
        body: {
          type,
          busId,
          eta: type === 'route_started' ? eta : undefined,
        },
      });

      if (error) {
        console.error('Error sending notification:', error);
        toast({
          title: "Error",
          description: "Failed to send notification",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: `${type === 'route_started' ? 'Route started' : 'Emergency alert'} notification sent to ${data.recipientCount} recipients`,
      });

      setOpen(false);
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({
        title: "Error",
        description: "Failed to send notification",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isEmergency = type === "emergency_alert";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={isEmergency ? "destructive" : "default"}
          size="lg"
          className="flex-1"
        >
          {isEmergency ? (
            <>
              <AlertTriangle className="w-5 h-5 mr-2" />
              Emergency Alert
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Start Route
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEmergency ? "Send Emergency Alert" : "Start Route Notification"}
          </DialogTitle>
          <DialogDescription>
            {isEmergency
              ? "This will send an emergency alert to all students, parents, and administrators. Use only in case of actual emergency."
              : "This will notify all students and parents that you have started the route."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {!isEmergency && (
            <div className="space-y-2">
              <Label htmlFor="eta">Estimated Time to Next Stop (minutes)</Label>
              <Input
                id="eta"
                type="number"
                value={eta}
                onChange={(e) => setEta(Number(e.target.value))}
                min="0"
                max="120"
              />
            </div>
          )}
          
          <div className="flex space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendNotification}
              disabled={loading}
              variant={isEmergency ? "destructive" : "default"}
              className="flex-1"
            >
              {loading ? "Sending..." : "Send Notification"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationDialog;
