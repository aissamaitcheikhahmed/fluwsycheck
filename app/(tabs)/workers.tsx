import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Search, Phone, Mail } from 'lucide-react-native';
import { WorkerRow } from '@/components/WorkerRow';
import { mockWorkers } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import type { Worker } from '@/types';

export default function WorkersScreen() {
  const { restaurant } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  // Filter workers by restaurant
  const restaurantWorkers = mockWorkers.filter(worker => 
    worker.restaurant_id === restaurant?.id
  );

  const filteredWorkers = restaurantWorkers.filter(worker =>
    `${worker.first_name} ${worker.last_name} ${worker.email}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const handleWorkerPress = (worker: Worker) => {
    setSelectedWorker(selectedWorker?.id === worker.id ? null : worker);
  };

  const renderWorkerDetail = (worker: Worker) => (
    <View style={styles.detailContainer}>
      <View style={styles.detailRow}>
        <Mail size={16} color="#6B7280" />
        <Text style={styles.detailText}>{worker.email}</Text>
      </View>
      <View style={styles.detailRow}>
        <Phone size={16} color="#6B7280" />
        <Text style={styles.detailText}>{worker.phone}</Text>
      </View>
      <View style={styles.detailRow}>
        <Text style={styles.roleLabel}>Role:</Text>
        <Text style={styles.roleText}>{worker.role}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Workers</Text>
        <Text style={styles.subtitle}>{restaurant?.name}</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search workers by name or email..."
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
          <View>
            <WorkerRow 
              worker={item} 
              onPress={() => handleWorkerPress(item)}
              showStatus={false}
            />
            {selectedWorker?.id === item.id && renderWorkerDetail(item)}
          </View>
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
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
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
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
  detailContainer: {
    backgroundColor: '#F8FAFC',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    borderTopWidth: 0,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#374151',
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  roleText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#374151',
    textTransform: 'capitalize',
  },
});