
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Navigate, useNavigate } from "react-router-dom";
import { Bus } from "lucide-react";

const Index = () => {
  const { isAuthenticated, profile } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated && profile) {
    switch (profile.role) {
      case "student":
        return <Navigate to="/student" replace />;
      case "parent":
        return <Navigate to="/parent" replace />;
      case "driver":
        return <Navigate to="/driver" replace />;
      case "admin":
        return <Navigate to="/admin" replace />;
      default:
        break;
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-6">
        <div className="flex flex-col items-center space-y-4 p-6 bg-white rounded-lg shadow-lg">
          <div className="bg-bus rounded-full p-4 mb-2">
            <Bus className="h-12 w-12 text-bus-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">School Bus Beacon</h2>
          <p className="text-gray-600 text-center mb-4">
            Track and manage your school bus in real-time
          </p>
          
          <Button
            className="w-full"
            onClick={() => navigate("/auth")}
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
