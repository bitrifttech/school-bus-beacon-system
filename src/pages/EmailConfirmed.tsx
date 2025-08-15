
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function EmailConfirmed() {
  const navigate = useNavigate();
  
  useEffect(() => {
    toast({
      title: "Email Confirmed",
      description: "Your email has been successfully verified.",
    });
  }, []);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="h-16 w-16 text-green-500" />
        </div>
        
        <h1 className="text-2xl font-bold mb-2">Email Confirmed!</h1>
        <p className="text-gray-600 mb-6">
          Your email has been successfully verified. You can now access all features of School Bus Beacon.
        </p>
        
        <div className="flex flex-col space-y-4">
          <Button 
            onClick={() => navigate("/auth")}
            className="w-full"
          >
            Go to Login
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => navigate("/")}
            className="w-full"
          >
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
