import { captureRef } from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system';

export async function captureCompositeImage(viewRef: any): Promise<string> {
  try {
    const uri = await captureRef(viewRef, {
      format: 'jpg',
      quality: 0.8,
      result: 'tmpfile',
    });
    
    return uri;
  } catch (error) {
    console.error('Error capturing composite image:', error);
    throw new Error('Failed to capture image');
  }
}

export async function saveSignatureToFile(signatureData: string): Promise<string> {
  try {
    // Remove data URL prefix if present
    const base64Data = signatureData.replace(/^data:image\/[a-z]+;base64,/, '');
    
    const fileName = `signature_${Date.now()}.png`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    
    await FileSystem.writeAsStringAsync(fileUri, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    return fileUri;
  } catch (error) {
    console.error('Error saving signature:', error);
    throw new Error('Failed to save signature');
  }
}

export function generateDeviceId(): string {
  return `device_${Math.random().toString(36).substr(2, 9)}`;
}