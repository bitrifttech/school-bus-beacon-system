
export const STUDENT_STATUSES = ["Waiting", "On-Board", "Missing", "Absent"] as const;
export const BUS_STATUSES = ["On-Time", "Delayed", "Arrived", "En-Route", "Cancelled"] as const;
export const USER_ROLES = ["student", "parent", "driver", "admin"] as const;

export const GRADE_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);

export const DEFAULT_LOCATION = {
  lat: 30.2672,
  lng: -97.7431
};

export const DEFAULT_STOP_LOCATION = {
  lat: 30.2672,
  lng: -97.7431,
  name: "Default Stop"
};
