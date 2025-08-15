
export interface DriverProfile {
  id: string;
  profile_id: string;
  license_number?: string;
  license_expiry?: string;
  years_experience?: number;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface ParentProfile {
  id: string;
  profile_id: string;
  phone_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  preferred_notification_method?: 'email' | 'sms' | 'both';
  created_at: string;
  updated_at: string;
}

export interface StudentProfile {
  id: string;
  profile_id: string;
  student_id?: string;
  grade?: number;
  school_name?: string;
  pickup_address?: string;
  dropoff_address?: string;
  special_needs?: string;
  medical_conditions?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  created_at: string;
  updated_at: string;
  students?: {
    id: string;
    name: string;
    grade?: number;
    bus_id?: string;
    status?: string;
  };
}

export interface AdminProfile {
  id: string;
  profile_id: string;
  department?: string;
  phone_number?: string;
  permissions?: any;
  created_at: string;
  updated_at: string;
}
