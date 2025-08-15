
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  type: 'route_started' | 'emergency_alert';
  busId: string;
  eta?: number;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { type, busId, eta }: NotificationRequest = await req.json();

    // Get the current user (driver)
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      console.error('User authentication error:', userError);
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get bus information
    const { data: bus, error: busError } = await supabaseClient
      .from('buses')
      .select('*')
      .eq('id', busId)
      .single();

    if (busError || !bus) {
      console.error('Bus not found:', busError);
      return new Response(JSON.stringify({ error: 'Bus not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get all user assignments for this bus
    const { data: userAssignments, error: assignmentsError } = await supabaseClient
      .from('user_bus_assignments')
      .select('user_id')
      .eq('bus_id', busId);

    if (assignmentsError) {
      console.error('Error fetching user assignments:', assignmentsError);
      return new Response(JSON.stringify({ error: 'Failed to fetch user assignments' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get assigned user IDs
    const assignedUserIds = userAssignments?.map(assignment => assignment.user_id) || [];

    // Get students from the assigned users by checking if they have student records
    let studentUserIds: string[] = [];
    if (assignedUserIds.length > 0) {
      const { data: students, error: studentsError } = await supabaseClient
        .from('students')
        .select('profile_id')
        .in('profile_id', assignedUserIds)
        .not('profile_id', 'is', null);

      if (!studentsError && students) {
        studentUserIds = students.map(student => student.profile_id).filter(Boolean);
      }
    }

    // Get parent IDs for the student users
    let parentIds: string[] = [];
    if (studentUserIds.length > 0) {
      const { data: parentRelationships, error: parentsError } = await supabaseClient
        .from('parent_child_relationships')
        .select('parent_id')
        .in('child_id', studentUserIds);

      if (!parentsError && parentRelationships) {
        parentIds = parentRelationships.map(rel => rel.parent_id);
      }
    }

    // Get all admin user IDs
    const { data: admins, error: adminsError } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('role', 'admin');

    const adminIds = (!adminsError && admins) ? admins.map(admin => admin.id) : [];

    // Combine student user IDs, parent IDs, and admin IDs for recipients
    const recipients = [...studentUserIds, ...parentIds, ...adminIds];

    // Create notification message
    let message = '';

    if (type === 'route_started') {
      message = `Bus #${bus.number} has started its route. ETA to next stop: ${eta || 0} minutes.`;
    } else if (type === 'emergency_alert') {
      message = `EMERGENCY: Bus #${bus.number} on route ${bus.route || 'Unknown'} requires immediate assistance. Please contact emergency services if needed.`;
    }

    // Insert notification into database
    const { data: notification, error: notificationError } = await supabaseClient
      .from('notifications')
      .insert({
        type,
        bus_id: busId,
        driver_id: user.id,
        message,
        recipients,
        eta: eta || null,
      })
      .select()
      .single();

    if (notificationError) {
      console.error('Error creating notification:', notificationError);
      return new Response(JSON.stringify({ error: 'Failed to create notification' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Notification sent successfully:', notification);

    return new Response(JSON.stringify({ 
      success: true, 
      notification,
      recipientCount: recipients.length 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in send-notification function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

serve(handler);
