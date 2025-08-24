export type WorkerStatus = 'not_checked_in' | 'checked_in' | 'on_pause';

export interface Worker {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: string;
  avatar_url?: string;
  status: WorkerStatus;
  plannedStart?: string;
  plannedEnd?: string;
  lastEventTime?: Date;
  restaurant_id: string;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  geo: {
    lat: number;
    lng: number;
    radius_m: number;
  };
  timezone: string;
  organization_id: string;
  active: boolean;
}

export interface Organization {
  id: string;
  name: string;
  created_at: string;
  active: boolean;
}

export interface Manager {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'manager' | 'admin';
  restaurant_id: string;
  organization_id: string;
}

export interface ClockEvent {
  id: string;
  worker_id: string;
  restaurant_id: string;
  type: 'check_in' | 'break_start' | 'break_end' | 'check_out';
  occurred_at: string;
  method: string;
  geo: {
    lat: number;
    lng: number;
    acc: number;
  };
  photo_url: string;
  signature_url?: string;
}

export interface Contract {
  id: string;
  version: string;
  title: string;
  content: string;
  required: boolean;
  active: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  manager: Manager | null;
  restaurant: Restaurant | null;
  token: string | null;
}