import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { X, RotateCcw } from 'lucide-react-native';
import SignatureScreen from 'react-native-signature-canvas';
import { captureRef } from 'react-native-view-shot';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import type { Worker } from '@/types';
import { mockContract } from '@/data/mockData';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface CheckInModalProps {
  visible: boolean;
  worker: Worker | null;
  onClose: () => void;
  onCheckIn: (photoUri: string, signatureUri: string) => Promise<void>;
}

export function CheckInModal({ visible, worker, onClose, onCheckIn }: CheckInModalProps) {
  const { restaurant } = useAuth();
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [locationPermission, requestLocationPermission] = Location.useForegroundPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [hasSignature, setHasSignature] = useState(false);
  const [signatureData, setSignatureData] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const cameraRef = useRef<CameraView>(null);
  const signatureRef = useRef<any>(null);
  const compositeRef = useRef<View>(null);

  useEffect(() => {
    if (visible && !cameraPermission?.granted) {
      requestCameraPermission();
    }
    if (visible && !locationPermission?.granted) {
      requestLocationPermission();
    }
  }, [visible]);

  const handleSignature = (signature: string) => {
    setSignatureData(signature);
    setHasSignature(true);
  };

  const clearSignature = () => {
    signatureRef.current?.clearSignature();
    setHasSignature(false);
    setSignatureData('');
  };

  const handleCheckIn = async () => {
    if (!hasSignature || !worker) return;

    setIsSubmitting(true);
    try {
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Capture composite image
      const compositeUri = await captureRef(compositeRef, {
        format: 'jpg',
        quality: 0.8,
      });

      await onCheckIn(compositeUri, signatureData);
    } catch (error) {
      Alert.alert('Error', 'Failed to complete check-in. Please try again.');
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
            Camera permission is required to check in
          </Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <View style={styles.container} ref={compositeRef}>
        {/* Camera */}
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
        />

        {/* Contract Overlay */}
        <View style={styles.overlay}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.flipButton} 
              onPress={() => setFacing(current => current === 'back' ? 'front' : 'back')}
            >
              <RotateCcw size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Contract Content */}
          <View style={styles.contractContainer}>
            <Text style={styles.contractTitle}>
              {restaurant?.name} - {mockContract.title}
            </Text>
            <Text style={styles.contractContent}>{mockContract.content}</Text>
            
            {/* Signature Area */}
            <View style={styles.signatureContainer}>
              <Text style={styles.signatureLabel}>
                Sign here to confirm check-in:
              </Text>
              <View style={styles.signaturePad}>
                <SignatureScreen
                  ref={signatureRef}
                  onOK={handleSignature}
                  onEmpty={() => setHasSignature(false)}
                  descriptionText=""
                  clearText="Clear"
                  confirmText="Done"
                  webStyle={`
                    .m-signature-pad {
                      box-shadow: none;
                      border: 2px dashed #D1D5DB;
                      border-radius: 8px;
                      background-color: rgba(255, 255, 255, 0.9);
                    }
                    .m-signature-pad--body {
                      border: none;
                    }
                    .m-signature-pad--footer {
                      display: none;
                    }
                  `}
                />
              </View>
            </View>
          </View>

          {/* Bottom Actions */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.clearButton} 
              onPress={clearSignature}
            >
              <Text style={styles.clearButtonText}>Clear Signature</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.checkInButton,
                (!hasSignature || isSubmitting) && styles.checkInButtonDisabled
              ]}
              onPress={handleCheckIn}
              disabled={!hasSignature || isSubmitting}
            >
              <Text style={styles.checkInButtonText}>
                {isSubmitting ? 'Checking In...' : 'Agree & Check In'}
              </Text>
            </TouchableOpacity>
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
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  contractContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    flex: 1,
    maxHeight: screenHeight * 0.6,
  },
  contractTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  contractContent: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 20,
  },
  signatureContainer: {
    flex: 1,
  },
  signatureLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  signaturePad: {
    flex: 1,
    minHeight: 120,
    borderRadius: 8,
    overflow: 'hidden',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    paddingTop: 20,
    gap: 12,
  },
  clearButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  checkInButton: {
    flex: 2,
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkInButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  checkInButtonText: {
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