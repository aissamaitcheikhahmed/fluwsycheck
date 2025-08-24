import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ClockEvent } from '@/types';

const STORAGE_KEYS = {
  PENDING_EVENTS: 'pending_events',
  LAST_LOCATION: 'last_location',
  AUTH_TOKEN: 'auth_token',
} as const;

export class StorageService {
  // Offline queue management
  static async addPendingEvent(event: Omit<ClockEvent, 'id'>): Promise<void> {
    try {
      const existing = await this.getPendingEvents();
      const newEvent = {
        ...event,
        id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };
      
      await AsyncStorage.setItem(
        STORAGE_KEYS.PENDING_EVENTS,
        JSON.stringify([...existing, newEvent])
      );
    } catch (error) {
      console.error('Error adding pending event:', error);
    }
  }

  static async getPendingEvents(): Promise<ClockEvent[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_EVENTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting pending events:', error);
      return [];
    }
  }

  static async removePendingEvent(eventId: string): Promise<void> {
    try {
      const existing = await this.getPendingEvents();
      const filtered = existing.filter(event => event.id !== eventId);
      await AsyncStorage.setItem(
        STORAGE_KEYS.PENDING_EVENTS,
        JSON.stringify(filtered)
      );
    } catch (error) {
      console.error('Error removing pending event:', error);
    }
  }

  static async clearPendingEvents(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.PENDING_EVENTS);
    } catch (error) {
      console.error('Error clearing pending events:', error);
    }
  }

  // Location persistence
  static async saveLastLocation(locationId: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_LOCATION, locationId);
    } catch (error) {
      console.error('Error saving last location:', error);
    }
  }

  static async getLastLocation(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.LAST_LOCATION);
    } catch (error) {
      console.error('Error getting last location:', error);
      return null;
    }
  }

  // Authentication
  static async saveAuthToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      console.error('Error saving auth token:', error);
    }
  }

  static async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  static async removeAuthToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error removing auth token:', error);
    }
  }
}