
// Mock data for the School Bus Beacon System

export type BusStatus = 'On-Time' | 'Delayed' | 'Cancelled';
export type StudentStatus = 'On-Board' | 'Missing' | 'Waiting';

export interface Bus {
  id: string;
  number: number; // Changed from string to number to match database
  route: string;
  status: BusStatus;
  location: {
    lat: number;
    lng: number;
  };
  eta: number; // minutes
  driver: string;
}

export interface Student {
  id: string;
  name: string;
  grade: number; // Changed from string to number to match database
  bus_id: string; // Changed from busId to bus_id to match database
  status: StudentStatus;
  stop_location: {
    lat: number;
    lng: number;
  };
}

// Mock data for buses
export const mockBuses: Bus[] = [
  {
    id: 'bus-1',
    number: 143, // Changed from string to number
    route: 'North Route',
    status: 'On-Time',
    location: {
      lat: 40.7128,
      lng: -74.0060,
    },
    eta: 8,
    driver: 'John Smith',
  },
  {
    id: 'bus-2',
    number: 287, // Changed from string to number
    route: 'East Route',
    status: 'Delayed',
    location: {
      lat: 40.7138,
      lng: -74.0050,
    },
    eta: 15,
    driver: 'Sarah Johnson',
  },
  {
    id: 'bus-3',
    number: 356, // Changed from string to number
    route: 'West Route',
    status: 'On-Time',
    location: {
      lat: 40.7118,
      lng: -74.0070,
    },
    eta: 5,
    driver: 'Michael Brown',
  },
];

// Mock data for students
export const mockStudents: Student[] = [
  {
    id: 'student-1',
    name: 'Emma Thompson',
    grade: 9, // Changed from string to number
    bus_id: 'bus-1', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7140,
      lng: -74.0055,
    },
  },
  {
    id: 'student-2',
    name: 'James Wilson',
    grade: 8, // Changed from string to number
    bus_id: 'bus-1', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7145,
      lng: -74.0050,
    },
  },
  {
    id: 'student-3',
    name: 'Olivia Garcia',
    grade: 10, // Changed from string to number
    bus_id: 'bus-1', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7135,
      lng: -74.0045,
    },
  },
  {
    id: 'student-4',
    name: 'Noah Martinez',
    grade: 7, // Changed from string to number
    bus_id: 'bus-2', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7150,
      lng: -74.0040,
    },
  },
  {
    id: 'student-5',
    name: 'Sophia Lee',
    grade: 9, // Changed from string to number
    bus_id: 'bus-2', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7155,
      lng: -74.0035,
    },
  },
  {
    id: 'student-6',
    name: 'William Davis',
    grade: 8, // Changed from string to number
    bus_id: 'bus-3', // Changed from busId to bus_id
    status: 'Waiting',
    stop_location: {
      lat: 40.7130,
      lng: -74.0075,
    },
  },
];

// Function to get a bus by ID
export const getBusById = (id: string): Bus | undefined => {
  return mockBuses.find(bus => bus.id === id);
};

// Function to get students by bus ID
export const getStudentsByBusId = (busId: string): Student[] => {
  return mockStudents.filter(student => student.bus_id === busId);
};

// Initial student bus assignment for demo purposes
export const currentStudentBusId = 'bus-1';
