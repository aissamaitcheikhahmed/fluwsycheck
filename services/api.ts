import type { Worker, Restaurant, ClockEvent, Manager } from '@/types';
import { mockManager, mockRestaurant } from '@/data/mockData';

const API_BASE_URL = 'https://api.fluwsscheck.com'; // Replace with your actual API URL

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Authentication
  async login(email: string, password: string): Promise<{ token: string }> {
    // Mock login for demo
    if (email === 'manager@restaurant.com' && password === 'demo123') {
      return { token: 'mock_jwt_token_12345' };
    }
    throw new Error('Invalid credentials');
  }

  async getManagerProfile(): Promise<{ manager: Manager; restaurant: Restaurant }> {
    // Mock response for demo
    return {
      manager: mockManager,
      restaurant: mockRestaurant,
    };
  }

  // Restaurants
  async updateRestaurant(restaurantId: string, data: { name: string; address: string }): Promise<Restaurant> {
    // Mock update for demo
    return {
      ...mockRestaurant,
      name: data.name,
      address: data.address,
    };
  }

  // Workers
  async getWorkers(restaurantId: string, search?: string): Promise<Worker[]> {
    const params = new URLSearchParams();
    params.append('restaurant_id', restaurantId);
    if (search) params.append('search', search);
    return this.request(`/workers?${params}`);
  }

  async getTodayWorkers(restaurantId: string): Promise<Worker[]> {
    return this.request(`/today?restaurant_id=${restaurantId}`);
  }

  async getWorkerStatus(workerId: string): Promise<{
    status: string;
    last_event: ClockEvent | null;
  }> {
    return this.request(`/workers/${workerId}/status-today`);
  }

  // Clock Events
  async createClockEvent(event: Omit<ClockEvent, 'id'>): Promise<ClockEvent> {
    return this.request('/clock-events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  // File Uploads
  async getSignedUploadUrl(fileName: string, fileType: string): Promise<{
    url: string;
    fields: Record<string, string>;
  }> {
    return this.request('/uploads/signed-url', {
      method: 'POST',
      body: JSON.stringify({ fileName, fileType }),
    });
  }

  async uploadFile(file: string, uploadUrl: string, fields: Record<string, string>): Promise<string> {
    const formData = new FormData();
    
    // Add fields from signed URL
    Object.entries(fields).forEach(([key, value]) => {
      formData.append(key, value);
    });

    // Add the file
    formData.append('file', {
      uri: file,
      type: 'image/jpeg',
      name: 'photo.jpg',
    } as any);

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return uploadUrl; // Return the final URL
  }
}

export const apiService = new ApiService();