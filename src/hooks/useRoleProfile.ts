
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useRoleProfile = (userId: string, expectedRole: string) => {
  const [roleProfile, setRoleProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoleProfile = async () => {
      if (!userId || !expectedRole) {
        setIsLoading(false);
        return;
      }

      try {
        console.log(`useRoleProfile: Fetching profile for user ${userId} with expected role ${expectedRole}`);
        
        // Get the user's basic profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (profileError) {
          console.error('useRoleProfile: Error fetching profile:', profileError);
          setError(`Profile fetch error: ${profileError.message}`);
          setIsLoading(false);
          return;
        }

        if (!profile) {
          console.log('useRoleProfile: No profile found for user');
          setError('No profile found');
          setIsLoading(false);
          return;
        }

        console.log('useRoleProfile: Profile found:', profile);

        // For drivers, also fetch assigned bus information
        let additionalData = null;
        if (profile.role === 'driver') {
          const { data: bus, error: busError } = await supabase
            .from('buses')
            .select('*')
            .eq('driver_user_id', userId)
            .maybeSingle();

          if (!busError && bus) {
            additionalData = { buses: bus };
          }
        }

        // For students, fetch their student record
        if (profile.role === 'student') {
          const { data: student, error: studentError } = await supabase
            .from('students')
            .select('*')
            .eq('profile_id', userId)
            .maybeSingle();

          if (!studentError && student) {
            additionalData = { students: student };
          }
        }

        // Combine basic profile with additional data
        const combinedProfile = {
          ...profile,
          roleProfile: additionalData
        };

        console.log('useRoleProfile: Final combined profile:', combinedProfile);
        setRoleProfile(combinedProfile);
        setError(null);
      } catch (err: any) {
        console.error('useRoleProfile: Exception:', err);
        setError(`Exception: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoleProfile();
  }, [userId, expectedRole]);

  return { roleProfile, isLoading, error };
};
