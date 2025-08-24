import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Building2, MapPin, Clock, LogOut, CreditCard as Edit3, Save, X, User } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';

export default function SettingsScreen() {
  const { manager, restaurant, logout, updateRestaurant } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(restaurant?.name || '');
  const [editedAddress, setEditedAddress] = useState(restaurant?.address || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!restaurant || !editedName.trim()) {
      Alert.alert('Error', 'Restaurant name is required');
      return;
    }

    setIsSaving(true);
    try {
      const updatedRestaurant = await apiService.updateRestaurant(restaurant.id, {
        name: editedName.trim(),
        address: editedAddress.trim(),
      });
      
      updateRestaurant(updatedRestaurant);
      setIsEditing(false);
      Alert.alert('Success', 'Restaurant information updated');
    } catch (error) {
      Alert.alert('Error', 'Failed to update restaurant information');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedName(restaurant?.name || '');
    setEditedAddress(restaurant?.address || '');
    setIsEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  if (!manager || !restaurant) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Manager Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Manager Profile</Text>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <User size={32} color="#FFFFFF" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.managerName}>
                {manager.first_name} {manager.last_name}
              </Text>
              <Text style={styles.managerEmail}>{manager.email}</Text>
              <Text style={styles.managerRole}>{manager.role}</Text>
            </View>
          </View>
        </View>

        {/* Restaurant Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Restaurant Information</Text>
            {!isEditing ? (
              <TouchableOpacity 
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Edit3 size={16} color="#3B82F6" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.editActions}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={handleCancel}
                >
                  <X size={16} color="#6B7280" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  <Save size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.restaurantCard}>
            <View style={styles.restaurantRow}>
              <Building2 size={20} color="#6B7280" />
              <View style={styles.restaurantInfo}>
                <Text style={styles.fieldLabel}>Restaurant Name</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={editedName}
                    onChangeText={setEditedName}
                    placeholder="Enter restaurant name"
                    placeholderTextColor="#9CA3AF"
                  />
                ) : (
                  <Text style={styles.fieldValue}>{restaurant.name}</Text>
                )}
              </View>
            </View>

            <View style={styles.restaurantRow}>
              <MapPin size={20} color="#6B7280" />
              <View style={styles.restaurantInfo}>
                <Text style={styles.fieldLabel}>Address</Text>
                {isEditing ? (
                  <TextInput
                    style={styles.editInput}
                    value={editedAddress}
                    onChangeText={setEditedAddress}
                    placeholder="Enter restaurant address"
                    placeholderTextColor="#9CA3AF"
                    multiline
                  />
                ) : (
                  <Text style={styles.fieldValue}>{restaurant.address}</Text>
                )}
              </View>
            </View>

            <View style={styles.restaurantRow}>
              <Clock size={20} color="#6B7280" />
              <View style={styles.restaurantInfo}>
                <Text style={styles.fieldLabel}>Timezone</Text>
                <Text style={styles.fieldValue}>{restaurant.timezone}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  section: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  managerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  managerEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  managerRole: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    textTransform: 'capitalize',
  },
  restaurantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  restaurantInfo: {
    marginLeft: 12,
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 16,
    color: '#111827',
  },
  editInput: {
    fontSize: 16,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  editButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#3B82F6',
  },
  editActions: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  logoutText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
    color: '#EF4444',
  },
});