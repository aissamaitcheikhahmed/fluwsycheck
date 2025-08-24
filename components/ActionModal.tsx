import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { X, RotateCcw, Pause, Square, Play } from 'lucide-react-native';
import { captureRef } from 'react-native-view-shot';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import type { Worker } from '@/types';

interface ActionModalProps {
  visible: boolean;
  worker: Worker | null;
  onClose: () => void;
  onAction: (action: 'pause' | 'stop' | 'resume', photoUri: string) => Promise<void>;
}

export function ActionModal({ visible, worker, onClose, onAction }: ActionModalProps) {
  const { restaurant } = useAuth();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const cameraRef = useRef<CameraView>(null);
  const compositeRef = useRef<View>(null);

  const getAvailableActions = () => {
    if (!worker) return [];
    
    switch (worker.status) {
      case 'checked_in':
        return [
          { key: 'pause', label: 'Start Break', icon: Pause, color: '#F59E0B' },
          { key: 'stop', label: 'Check Out', icon: Square, color: '#EF4444' },
        ];
      case 'on_pause':
        return [
          { key: 'resume', label: 'End Break', icon: Play, color: '#10B981' },
          { key: 'stop', label: 'Check Out', icon: Square, color: '#EF4444' },
        ];
      default:
        return [];
    }
  };

  const handleAction = async (actionType: 'pause' | 'stop' | 'resume') => {
    if (!worker) return;

    setIsSubmitting(true);
    try {
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Capture photo
      const photoUri = await captureRef(compositeRef, {
        format: 'jpg',
        quality: 0.8,
      });

      await onAction(actionType, photoUri);
    } catch (error) {
      Alert.alert('Error', 'Failed to complete action. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cameraPermission) {
    return null;
  }

  if (!cameraPermission.granted) {
    return (
      <Modal visible={visible} animationType="slide">
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Camera permission is required
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  const actions = getAvailableActions();

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <View style={styles.container} ref={compositeRef}>
        {/* Camera */}
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
        />

        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.workerName}>
              {worker?.first_name} {worker?.last_name} - {restaurant?.name}
            </Text>
            <TouchableOpacity 
              style={styles.flipButton} 
              onPress={() => setFacing(current => current === 'back' ? 'front' : 'back')}
            >
              <RotateCcw size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            <Text style={styles.actionTitle}>Choose an action:</Text>
            {actions.map((action) => {
              const IconComponent = action.icon;
              return (
                <TouchableOpacity
                  key={action.key}
                  style={[styles.actionButton, { backgroundColor: action.color }]}
                  onPress={() => handleAction(action.key as any)}
                  disabled={isSubmitting}
                >
                  <IconComponent size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>
                    {isSubmitting ? 'Processing...' : action.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  actionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: 20,
    marginBottom: Platform.OS === 'ios' ? 40 : 20,
    borderRadius: 16,
    padding: 20,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  actionButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  permissionText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});