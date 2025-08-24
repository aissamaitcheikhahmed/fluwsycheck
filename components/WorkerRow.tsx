import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Clock } from 'lucide-react-native';
import type { Worker } from '@/types';

interface WorkerRowProps {
  worker: Worker;
  onPress: () => void;
  showStatus?: boolean;
}

export function WorkerRow({ worker, onPress, showStatus = true }: WorkerRowProps) {
  const getStatusColor = (status: Worker['status']) => {
    switch (status) {
      case 'checked_in':
        return '#10B981';
      case 'on_pause':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: Worker['status']) => {
    switch (status) {
      case 'checked_in':
        return 'Checked In';
      case 'on_pause':
        return 'On Pause';
      default:
        return 'Not Checked In';
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const formatTime = (time?: string) => {
    if (!time) return '';
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>
          {getInitials(worker.first_name, worker.last_name)}
        </Text>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.name}>
          {worker.first_name} {worker.last_name}
        </Text>
        
        {worker.plannedStart && worker.plannedEnd && (
          <View style={styles.timeContainer}>
            <Clock size={14} color="#6B7280" />
            <Text style={styles.timeText}>
              {formatTime(worker.plannedStart)} - {formatTime(worker.plannedEnd)}
            </Text>
          </View>
        )}
        
        <Text style={styles.role}>{worker.role}</Text>
      </View>
      
      {showStatus && (
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(worker.status) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(worker.status) }]}>
            {getStatusText(worker.status)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initials: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  timeText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#6B7280',
  },
  role: {
    fontSize: 12,
    color: '#9CA3AF',
    textTransform: 'capitalize',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
});