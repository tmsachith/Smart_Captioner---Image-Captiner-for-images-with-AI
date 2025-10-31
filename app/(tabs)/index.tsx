import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomButton } from '@/components/ui/custom-button';
import { ErrorMessage } from '@/components/ui/error-message';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

import { useThemeColor } from '@/hooks/use-theme-color';
import { HuggingFaceService } from '@/services/huggingface';
import { StorageService } from '@/services/storage';
import { selectPhoto, takePhoto } from '@/utils/imageUtils';

const { width: screenWidth } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isApiConfigured, setIsApiConfigured] = useState(false);
  const [recentImages, setRecentImages] = useState<any[]>([]);

  const backgroundColor = useThemeColor(
    { light: '#F2F2F7', dark: '#000000' },
    'background'
  );

  const huggingFaceService = HuggingFaceService.getInstance();
  const storageService = StorageService.getInstance();

  useEffect(() => {
    checkApiConfiguration();
    loadRecentImages();
  }, []);

  const checkApiConfiguration = async () => {
    try {
      const token = await storageService.getApiToken();
      setIsApiConfigured(!!token);
    } catch (error) {
      console.error('Error checking API configuration:', error);
    }
  };

  const loadRecentImages = async () => {
    try {
      const history = await storageService.getCaptionHistory();
      setRecentImages(history.slice(0, 3)); // Show last 3 images
    } catch (error) {
      console.error('Error loading recent images:', error);
    }
  };

  const handleTakePhoto = async () => {
    try {
      setError(null);
      setIsLoading(true);

      const result = await takePhoto();
      if (result) {
        navigateToPhotoPreview(result.uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      setError('Failed to take photo. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPhoto = async () => {
    try {
      setError(null);
      setIsLoading(true);

      const result = await selectPhoto();
      if (result) {
        navigateToPhotoPreview(result.uri);
      }
    } catch (error) {
      console.error('Error selecting photo:', error);
      setError('Failed to select photo. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToPhotoPreview = (imageUri: string) => {
    // Navigate to photo preview screen with the image URI
    router.push({
      pathname: '/photo-preview',
      params: { imageUri }
    });
  };

  const handleConfigureApi = () => {
    Alert.prompt(
      'Configure API Token',
      'Enter your Hugging Face API token:',
      async (token) => {
        if (token && token.trim()) {
          try {
            await storageService.saveApiToken(token.trim());
            await huggingFaceService.setApiToken(token.trim());
            setIsApiConfigured(true);
            Alert.alert('Success', 'API token configured successfully!');
          } catch (error) {
            Alert.alert('Error', 'Failed to save API token');
          }
        }
      },
      'plain-text'
    );
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Smart Photo Caption Maker
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Take or select a photo to generate descriptive captions
          </ThemedText>
        </View>

        {/* API Configuration Warning */}
        {!isApiConfigured && (
          <View style={styles.warningContainer}>
            <Ionicons name="warning" size={24} color="#FF9500" />
            <View style={styles.warningContent}>
              <Text style={styles.warningText}>
                API token not configured. Please set your Hugging Face API token to use caption generation.
              </Text>
              <CustomButton
                title="Configure API Token"
                onPress={handleConfigureApi}
                variant="outline"
                size="small"
                style={styles.configureButton}
              />
            </View>
          </View>
        )}

        {/* Main Actions */}
        <View style={styles.actionsContainer}>
          <CustomButton
            title="Take Photo"
            onPress={handleTakePhoto}
            size="large"
            style={styles.primaryButton}
            icon={<Ionicons name="camera" size={24} color="white" style={{ marginRight: 8 }} />}
            disabled={!isApiConfigured}
          />

          <CustomButton
            title="Select Photo"
            onPress={handleSelectPhoto}
            size="large"
            variant="secondary"
            style={styles.secondaryButton}
            icon={<Ionicons name="images" size={24} color="#007AFF" style={{ marginRight: 8 }} />}
            disabled={!isApiConfigured}
          />
        </View>

        {/* Recent Images */}
        {recentImages.length > 0 && (
          <View style={styles.recentSection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent Photos
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.recentImagesContainer}
            >
              {recentImages.map((item) => (
                <View key={item.id} style={styles.recentImageItem}>
                  <Image
                    source={{ uri: item.imageUri }}
                    style={styles.recentImage}
                    contentFit="cover"
                  />
                  <Text numberOfLines={2} style={styles.recentCaption}>
                    {item.editedCaption || item.originalCaption}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Features */}
        <View style={styles.featuresSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Features
          </ThemedText>
          
          <View style={styles.featureItem}>
            <Ionicons name="eye" size={24} color="#007AFF" />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>AI-Powered Captions</Text>
              <Text style={styles.featureDescription}>
                Generate descriptive, accessibility-friendly captions using advanced AI
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="pencil" size={24} color="#007AFF" />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Edit & Customize</Text>
              <Text style={styles.featureDescription}>
                Easily edit generated captions to match your needs
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="share" size={24} color="#007AFF" />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Share & Save</Text>
              <Text style={styles.featureDescription}>
                Share photos with captions or save them for later use
              </Text>
            </View>
          </View>
        </View>

        {/* Error Display */}
        {error && (
          <ErrorMessage
            message={error}
            onDismiss={() => setError(null)}
            onRetry={() => setError(null)}
          />
        )}
      </ScrollView>

      {/* Loading Overlay */}
      <LoadingOverlay
        visible={isLoading}
        message="Processing..."
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  warningContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  warningContent: {
    flex: 1,
    marginLeft: 12,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 12,
    lineHeight: 20,
  },
  configureButton: {
    alignSelf: 'flex-start',
  },
  actionsContainer: {
    marginBottom: 30,
  },
  primaryButton: {
    marginBottom: 16,
  },
  secondaryButton: {
    marginBottom: 16,
  },
  recentSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  recentImagesContainer: {
    marginLeft: -20,
    paddingLeft: 20,
  },
  recentImageItem: {
    width: 120,
    marginRight: 12,
  },
  recentImage: {
    width: 120,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  recentCaption: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  featuresSection: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  featureContent: {
    flex: 1,
    marginLeft: 16,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#000',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
