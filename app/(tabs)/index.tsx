import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  RefreshControl,
} from 'react-native';
import { Search, Building2 } from 'lucide-react-native';
import { CheckInModal } from '@/components/CheckInModal';
import { ActionModal } from '@/components/ActionModal';
import { WorkerRow } from '@/components/WorkerRow';
import { mockWorkers } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import type { Worker, WorkerStatus } from '@/types';

export default function TodayScreen() {
  const { restaurant } = useAuth();
  const [workers, setWorkers] = useState(mockWorkers);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const filteredWorkers = workers.filter(worker =>
    `${worker.first_name} ${worker.last_name}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleWorkerPress = (worker: Worker) => {
    setSelectedWorker(worker);
    if (worker.status === 'not_checked_in') {
      setShowCheckInModal(true);
    } else {
      setShowActionModal(true);
    }
  };

  const handleCheckIn = async (photoUri: string, signatureUri: string) => {
    if (!selectedWorker) return;

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update worker status
      setWorkers(prev => prev.map(w => 
        w.id === selectedWorker.id 
          ? { ...w, status: 'checked_in' as WorkerStatus, lastEventTime: new Date() }
          : w
      ));

      setShowCheckInModal(false);
      setSelectedWorker(null);
      Alert.alert('Success', `${selectedWorker.first_name} has been checked in!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to check in. Please try again.');
    }
  };

  const handleAction = async (action: 'pause' | 'stop' | 'resume', photoUri: string) => {
    if (!selectedWorker) return;

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let newStatus: WorkerStatus;
      switch (action) {
        case 'pause':
          newStatus = 'on_pause';
          break;
        case 'stop':
          newStatus = 'not_checked_in';
          break;
        case 'resume':
          newStatus = 'checked_in';
          break;
      }

      setWorkers(prev => prev.map(w => 
        w.id === selectedWorker.id 
          ? { ...w, status: newStatus, lastEventTime: new Date() }
          : w
      ));

      setShowActionModal(false);
      setSelectedWorker(null);
      Alert.alert('Success', `Action completed for ${selectedWorker.first_name}!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to complete action. Please try again.');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Today's Schedule</Text>
        <View style={styles.restaurantInfo}>
          <Building2 size={16} color="#6B7280" />
          <Text style={styles.restaurantText}>{restaurant?.name}</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search workers..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      {/* Workers List */}
      <FlatList
        data={filteredWorkers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <WorkerRow 
            worker={item} 
            onPress={() => handleWorkerPress(item)}
          />
        )}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Modals */}
      <CheckInModal
        visible={showCheckInModal}
        worker={selectedWorker}
        onClose={() => {
          setShowCheckInModal(false);
          setSelectedWorker(null);
        }}
        onCheckIn={handleCheckIn}
      />

      <ActionModal
        visible={showActionModal}
        worker={selectedWorker}
        onClose={() => {
          setShowActionModal(false);
          setSelectedWorker(null);
        }}
        onAction={handleAction}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  restaurantText: {
    marginHorizontal: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});