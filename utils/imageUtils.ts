import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export interface ImagePickerResult {
  uri: string;
  type: 'image';
  fileName?: string;
}

/**
 * Request camera permissions
 */
export async function requestCameraPermissions(): Promise<boolean> {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Please allow camera access to take photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error requesting camera permissions:', error);
    return false;
  }
}

/**
 * Request media library permissions
 */
export async function requestMediaLibraryPermissions(): Promise<boolean> {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Photo Library Permission Required',
        'Please allow photo library access to select images.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error requesting media library permissions:', error);
    return false;
  }
}

/**
 * Take a photo using the camera
 */
export async function takePhoto(): Promise<ImagePickerResult | null> {
  try {
    const hasPermission = await requestCameraPermissions();
    if (!hasPermission) {
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
      exif: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      type: 'image',
      fileName: asset.fileName || undefined,
    };
  } catch (error) {
    console.error('Error taking photo:', error);
    Alert.alert(
      'Camera Error',
      'Failed to take photo. Please try again.',
      [{ text: 'OK' }]
    );
    return null;
  }
}

/**
 * Select a photo from the device gallery
 */
export async function selectPhoto(): Promise<ImagePickerResult | null> {
  try {
    const hasPermission = await requestMediaLibraryPermissions();
    if (!hasPermission) {
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
      exif: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      type: 'image',
      fileName: asset.fileName || undefined,
    };
  } catch (error) {
    console.error('Error selecting photo:', error);
    Alert.alert(
      'Gallery Error',
      'Failed to select photo. Please try again.',
      [{ text: 'OK' }]
    );
    return null;
  }
}

/**
 * Share image with caption
 */
export async function shareImageWithCaption(
  imageUri: string,
  caption: string
): Promise<boolean> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert(
        'Sharing Not Available',
        'Sharing is not available on this device.',
        [{ text: 'OK' }]
      );
      return false;
    }

    // Create a temporary text file with the caption
    const shareOptions: Sharing.SharingOptions = {
      mimeType: 'image/jpeg',
      dialogTitle: 'Share Photo with Caption',
    };

    await Sharing.shareAsync(imageUri, shareOptions);
    
    // Note: We can't directly share both image and text together in a single share.
    // Users will need to manually add the caption in the sharing app.
    // For a better experience, you might want to overlay the caption on the image
    // or use platform-specific sharing solutions.
    
    return true;
  } catch (error) {
    console.error('Error sharing image:', error);
    Alert.alert(
      'Share Error',
      'Failed to share image. Please try again.',
      [{ text: 'OK' }]
    );
    return false;
  }
}

/**
 * Save image to device gallery
 */
export async function saveImageToGallery(imageUri: string): Promise<boolean> {
  try {
    // Request permissions
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to save images to your gallery.',
        [{ text: 'OK' }]
      );
      return false;
    }

    // Save the image
    const asset = await MediaLibrary.createAssetAsync(imageUri);
    await MediaLibrary.createAlbumAsync('Smart Captioner', asset, false);
    
    Alert.alert(
      'Success',
      'Image saved to your gallery!',
      [{ text: 'OK' }]
    );
    
    return true;
  } catch (error) {
    console.error('Error saving image:', error);
    Alert.alert(
      'Save Error',
      'Failed to save image. Please try again.',
      [{ text: 'OK' }]
    );
    return false;
  }
}

/**
 * Get image dimensions
 */
export async function getImageDimensions(uri: string): Promise<{ width: number; height: number } | null> {
  try {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => {
        resolve(null);
      };
      img.src = uri;
    });
  } catch (error) {
    console.error('Error getting image dimensions:', error);
    return null;
  }
}

/**
 * Validate image file
 */
export function validateImage(uri: string): boolean {
  if (!uri) {
    return false;
  }

  // Check if it's a valid image URI
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
  const lowerUri = uri.toLowerCase();
  
  return imageExtensions.some(ext => lowerUri.includes(ext)) || 
         lowerUri.startsWith('data:image/') ||
         lowerUri.includes('ImagePicker') ||
         lowerUri.includes('image');
}

import * as Clipboard from 'expo-clipboard';

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    
    Alert.alert(
      'Caption Copied',
      'Caption has been copied to clipboard!',
      [{ text: 'OK' }]
    );
    
    return true;
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    Alert.alert(
      'Copy Error',
      'Failed to copy caption. Please try again.',
      [{ text: 'OK' }]
    );
    return false;
  }
}