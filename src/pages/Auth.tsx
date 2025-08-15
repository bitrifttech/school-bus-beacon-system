
import { AuthForm } from "@/components/Auth/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import { LoadingScreen } from "@/components/UI/LoadingScreen";
import { RoleBasedRedirect } from "@/components/Auth/RoleBasedRedirect";

export default function Auth() {
  const { isAuthenticated, profile, loading } = useAuth();
  
  // Log authentication state for debugging
  useEffect(() => {
    console.log("Auth page - Auth state:", {
      isAuthenticated,
      profile,
      loading,
      role: profile?.role
    });
  }, [isAuthenticated, profile, loading]);

  // Don't redirect while loading
  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  // Redirect authenticated users based on role
  if (isAuthenticated && profile) {
    console.log("Redirecting user to role-specific page:", profile.role);
    
    // Show toast for successful authentication
    toast({
      title: "Welcome!",
      description: `Redirecting to ${profile.role} dashboard`,
    });
    
    return <RoleBasedRedirect role={profile.role} />;
  }

  // Show auth form for non-authenticated users
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <AuthForm />
    </div>
  );
}
