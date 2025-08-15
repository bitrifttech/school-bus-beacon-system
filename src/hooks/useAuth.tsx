
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Session, User } from "@supabase/supabase-js";
import { toast } from "@/components/ui/use-toast";

export type Profile = {
  id: string;
  role: "student" | "parent" | "driver" | "admin";
  first_name: string | null;
  last_name: string | null;
};

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Setting up auth state listener");

    // First set up the auth listener before checking session
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log("Auth state changed:", event, newSession?.user?.id);
        
        // Handle explicit sign out event
        if (event === 'SIGNED_OUT' || !newSession) {
          console.log("User signed out or no session, clearing all state");
          setIsLoggingOut(true);
          setSession(null);
          setUser(null);
          setProfile(null);
          setLoading(false);
          // Don't navigate here - let the logout function handle navigation
          return;
        }
        
        // Skip profile fetching if we're in the process of logging out
        if (isLoggingOut) {
          console.log("Currently logging out, skipping profile fetch");
          return;
        }
        
        // Update session and user state synchronously
        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        // If we have a session with a user, fetch their profile
        if (newSession?.user) {
          console.log("Auth change detected with valid user, fetching profile");
          // Use setTimeout to prevent potential auth deadlocks
          setTimeout(() => {
            fetchProfile(newSession.user.id);
          }, 0);
        } else {
          console.log("Auth change with no user, clearing profile");
          setProfile(null);
          setLoading(false);
        }
      }
    );

    // Then check for existing session
    const checkSession = async () => {
      try {
        console.log("Checking for existing session");
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        
        console.log("Initial session check:", existingSession?.user?.id);
        
        // Reset logout state
        setIsLoggingOut(false);
        
        setSession(existingSession);
        setUser(existingSession?.user ?? null);
        
        if (existingSession?.user) {
          await fetchProfile(existingSession.user.id);
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error("Error checking session:", error);
        setLoading(false);
      }
    };
    
    checkSession();

    return () => {
      console.log("Cleaning up auth subscription");
      subscription.unsubscribe();
    };
  }, [isLoggingOut]);

  const fetchProfile = async (userId: string) => {
    try {
      console.log("Fetching profile for user:", userId);
      
      // Use the security definer function that bypasses RLS
      const { data, error } = await supabase.rpc('get_current_user_profile');

      if (error) {
        console.error("Error fetching profile with RPC:", error);
        // Fallback: try direct query if RPC fails
        console.log("Trying fallback direct query...");
        const { data: fallbackData, error: fallbackError } = await supabase
          .from("profiles")
          .select("id, role, first_name, last_name")
          .eq("id", userId)
          .single();
        
        if (fallbackError) {
          console.error("Fallback query also failed:", fallbackError);
          toast({
            title: "Error",
            description: "Failed to fetch profile: " + (fallbackError.message || error.message),
            variant: "destructive",
          });
          setLoading(false);
          return;
        }
        
        // Use fallback data
        setProfile({
          id: fallbackData.id,
          role: fallbackData.role as "student" | "parent" | "driver" | "admin",
          first_name: fallbackData.first_name,
          last_name: fallbackData.last_name,
        });
        setLoading(false);
        return;
      }

      console.log("Profile data from RPC:", data);
      
      // The RPC returns an array, so we take the first item
      const profileData = data && data.length > 0 ? data[0] : null;
      
      if (profileData) {
        setProfile({
          id: profileData.id,
          role: profileData.role as "student" | "parent" | "driver" | "admin",
          first_name: profileData.first_name,
          last_name: profileData.last_name,
        });
      } else {
        console.log("No profile data returned from RPC");
        setProfile(null);
      }
      
      setLoading(false);
    } catch (error: any) {
      console.error("Exception in fetchProfile:", error);
      toast({
        title: "Error",
        description: "Exception fetching profile: " + error.message,
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  return {
    user,
    session,
    profile,
    loading,
    isAuthenticated: !!user && !isLoggingOut,
  };
}
