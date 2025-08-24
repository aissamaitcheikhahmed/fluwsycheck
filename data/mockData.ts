import type { Worker, Restaurant, Organization, Manager } from '@/types';

export const mockOrganization: Organization = {
  id: 'org_1',
  name: 'Delicious Dining Group',
  created_at: '2024-01-01T00:00:00Z',
  active: true,
};

export const mockRestaurant: Restaurant = {
  id: 'rest_1',
  name: 'The Golden Fork',
  address: '123 Main Street, Downtown',
  geo: {
    lat: 40.7128,
    lng: -74.0060,
    radius_m: 50,
  },
  timezone: 'America/New_York',
  organization_id: mockOrganization.id,
  active: true,
};

export const mockManager: Manager = {
  id: 'mgr_1',
  email: 'manager@restaurant.com',
  first_name: 'John',
  last_name: 'Manager',
  role: 'manager',
  restaurant_id: mockRestaurant.id,
  organization_id: mockOrganization.id,
};

export const mockWorkers: Worker[] = [
  {
    id: '1',
    first_name: 'Sarah',
    last_name: 'Johnson',
    email: 'sarah@restaurant.com',
    phone: '+1 (555) 123-4567',
    role: 'server',
    status: 'not_checked_in',
    plannedStart: '09:00',
    plannedEnd: '17:00',
    restaurant_id: mockRestaurant.id,
  },
  {
    id: '2',
    first_name: 'Mike',
    last_name: 'Chen',
    email: 'mike@restaurant.com',
    phone: '+1 (555) 234-5678',
    role: 'cook',
    status: 'checked_in',
    plannedStart: '08:00',
    plannedEnd: '16:00',
    lastEventTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    restaurant_id: mockRestaurant.id,
  },
  {
    id: '3',
    first_name: 'Alex',
    last_name: 'Rodriguez',
    email: 'alex@restaurant.com',
    phone: '+1 (555) 345-6789',
    role: 'server',
    status: 'on_pause',
    plannedStart: '10:00',
    plannedEnd: '18:00',
    lastEventTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    restaurant_id: mockRestaurant.id,
  },
  {
    id: '4',
    first_name: 'Emma',
    last_name: 'Wilson',
    email: 'emma@restaurant.com',
    phone: '+1 (555) 456-7890',
    role: 'host',
    status: 'not_checked_in',
    plannedStart: '11:00',
    plannedEnd: '19:00',
    restaurant_id: mockRestaurant.id,
  },
  {
    id: '5',
    first_name: 'David',
    last_name: 'Brown',
    email: 'david@restaurant.com',
    phone: '+1 (555) 567-8901',
    role: 'manager',
    status: 'checked_in',
    plannedStart: '07:00',
    plannedEnd: '15:00',
    lastEventTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    restaurant_id: mockRestaurant.id,
  },
];

export const mockContract = {
  id: '1',
  version: '1.0',
  title: 'Employee Check-in Agreement',
  content: `By signing below, I confirm that:

• I am starting my scheduled shift
• I understand the restaurant policies
• I will follow all safety protocols
• My time will be accurately recorded

This digital signature serves as my acknowledgment of these terms.`,
  required: true,
  active: true,
};