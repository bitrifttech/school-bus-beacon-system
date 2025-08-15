
export type UserRole = "student" | "parent" | "driver" | "admin";

export type StudentStatus = "Waiting" | "On-Board" | "Missing" | "Absent";

export type BusStatus = "On-Time" | "Delayed" | "Arrived" | "En-Route" | "Cancelled";

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string | null;
  last_name: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: string;
  name: string;
  grade: number | null;
  bus_id: string | null;
  status: StudentStatus | null;
  stop_location?: any;
  profile_id: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Bus {
  id: string;
  number: number;
  name: string | null;
  driver: string | null;
  driver_user_id: string | null;
  route: string | null;
  status: BusStatus | null;
  eta: number | null;
  location: any;
  stop_location: any;
  stop_name: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserBusAssignment {
  id: string;
  user_id: string;
  bus_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ParentChildRelationship {
  id: string;
  parent_id: string;
  child_id: string;
  created_at?: string;
  updated_at?: string;
}

// Re-export profile-specific types
export type {
  DriverProfile,
  ParentProfile,
  StudentProfile,
  AdminProfile
} from './profiles';
