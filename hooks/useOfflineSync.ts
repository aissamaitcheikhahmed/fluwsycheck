import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { StorageService } from '@/services/storage';
import { apiService } from '@/services/api';
import type { ClockEvent } from '@/types';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
      
      // Auto-sync when coming back online
      if (state.isConnected) {
        syncPendingEvents();
      }
    });

    // Load initial pending count
    loadPendingCount();

    return unsubscribe;
  }, []);

  const loadPendingCount = async () => {
    const pending = await StorageService.getPendingEvents();
    setPendingCount(pending.length);
  };

  const syncPendingEvents = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    try {
      const pendingEvents = await StorageService.getPendingEvents();
      
      for (const event of pendingEvents) {
        try {
          // Remove temporary ID before sending
          const { id, ...eventData } = event;
          await apiService.createClockEvent(eventData);
          await StorageService.removePendingEvent(event.id);
        } catch (error) {
          console.error('Failed to sync event:', error);
          // Keep the event in queue for next sync attempt
        }
      }
      
      await loadPendingCount();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const addEventToQueue = async (event: Omit<ClockEvent, 'id'>) => {
    await StorageService.addPendingEvent(event);
    await loadPendingCount();
    
    // Try to sync immediately if online
    if (isOnline) {
      syncPendingEvents();
    }
  };

  return {
    isOnline,
    pendingCount,
    isSyncing,
    syncPendingEvents,
    addEventToQueue,
  };
}