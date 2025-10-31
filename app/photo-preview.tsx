import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomButton } from '@/components/ui/custom-button';
import { ErrorMessage } from '@/components/ui/error-message';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

import { useThemeColor } from '@/hooks/use-theme-color';
import { HuggingFaceService } from '@/services/huggingface';
import { StorageService } from '@/services/storage';
import { copyToClipboard, saveImageToGallery, shareImageWithCaption } from '@/utils/imageUtils';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function PhotoPreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ imageUri: string }>();
  const insets = useSafeAreaInsets();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalCaption, setOriginalCaption] = useState('');
  const [editedCaption, setEditedCaption] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [cachedCaption, setCachedCaption] = useState<string | null>(null);
  
  const backgroundColor = useThemeColor(
    { light: '#FFFFFF', dark: '#000000' },
    'background'
  );

  const textColor = useThemeColor(
    { light: '#000000', dark: '#FFFFFF' },
    'text'
  );

  const huggingFaceService = HuggingFaceService.getInstance();
  const storageService = StorageService.getInstance();

  const imageUri = params.imageUri;

  useEffect(() => {
    if (imageUri) {
      checkForCachedCaption();
    }
  }, [imageUri]);

  const checkForCachedCaption = async () => {
    try {
      const cached = await storageService.getCachedCaption(imageUri);
      if (cached) {
        setCachedCaption(cached);
        setOriginalCaption(cached);
        setEditedCaption(cached);
        setHasGenerated(true);
      }
    } catch (error) {
      console.error('Error checking cached caption:', error);
    }
  };

  const handleGenerateCaption = async () => {
    if (!imageUri) {
      setError('No image selected');
      return;
    }

    try {
      setError(null);
      setIsLoading(true);

      // Initialize the service if needed
      if (!huggingFaceService.isConfigured()) {
        await huggingFaceService.initialize();
      }

      const caption = await huggingFaceService.generateCaption(imageUri);
      
      setOriginalCaption(caption);
      setEditedCaption(caption);
      setHasGenerated(true);

      // Save to storage
      await saveCaptionToHistory(caption);
      
    } catch (error) {
      console.error('Error generating caption:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate caption';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const saveCaptionToHistory = async (caption: string) => {
    try {
      await storageService.saveCaptionHistory({
        imageUri,
        originalCaption: caption,
        editedCaption: isEditing ? editedCaption : undefined,
        isEdited: isEditing && editedCaption !== caption,
      });

      await storageService.saveLastPhotoCaption({
        imageUri,
        caption: isEditing ? editedCaption : caption,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  };

  const handleEditCaption = () => {
    setIsEditing(true);
  };

  const handleSaveCaption = async () => {
    if (!editedCaption.trim()) {
      Alert.alert('Error', 'Caption cannot be empty');
      return;
    }

    try {
      setIsEditing(false);
      
      // Save the edited caption
      await saveCaptionToHistory(originalCaption);
      
      Alert.alert('Success', 'Caption saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save caption');
    }
  };

  const handleCancelEdit = () => {
    setEditedCaption(originalCaption);
    setIsEditing(false);
  };

  const handleCopyCaption = async () => {
    const captionToCopy = editedCaption || originalCaption;
    if (!captionToCopy) {
      Alert.alert('Error', 'No caption to copy');
      return;
    }

    try {
      await copyToClipboard(captionToCopy);
    } catch (error) {
      Alert.alert('Error', 'Failed to copy caption');
    }
  };

  const handleShareImage = async () => {
    const captionToShare = editedCaption || originalCaption;
    if (!imageUri) {
      Alert.alert('Error', 'No image to share');
      return;
    }

    try {
      await shareImageWithCaption(imageUri, captionToShare);
    } catch (error) {
      Alert.alert('Error', 'Failed to share image');
    }
  };

  const handleSaveImage = async () => {
    if (!imageUri) {
      Alert.alert('Error', 'No image to save');
      return;
    }

    try {
      await saveImageToGallery(imageUri);
    } catch (error) {
      Alert.alert('Error', 'Failed to save image');
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  if (!imageUri) {
    return (
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Photo Preview</ThemedText>
        </View>
        <View style={styles.centered}>
          <ThemedText>No image selected</ThemedText>
          <CustomButton
            title="Go Back"
            onPress={handleGoBack}
            style={styles.goBackButton}
          />
        </View>
      </ThemedView>
    );
  }

  const displayCaption = editedCaption || originalCaption;

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Photo Preview</ThemedText>
          <View style={styles.headerSpacer} />
        </View>

        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            contentFit="contain"
            accessibilityLabel={displayCaption || 'Selected photo'}
          />
        </View>

        {/* Generate Caption Button */}
        {!hasGenerated && !cachedCaption && (
          <View style={styles.generateSection}>
            <CustomButton
              title="Generate Caption"
              onPress={handleGenerateCaption}
              size="large"
              icon={<Ionicons name="sparkles" size={24} color="white" style={{ marginRight: 8 }} />}
              loading={isLoading}
              disabled={isLoading}
            />
            <Text style={[styles.helpText, { color: textColor }]}>
              AI will analyze your photo and create a descriptive caption
            </Text>
          </View>
        )}

        {/* Caption Section */}
        {(hasGenerated || cachedCaption) && (
          <View style={styles.captionSection}>
            <View style={styles.captionHeader}>
              <ThemedText type="subtitle" style={styles.captionTitle}>
                Caption
              </ThemedText>
              {cachedCaption && (
                <View style={styles.cachedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.cachedText}>Cached</Text>
                </View>
              )}
            </View>

            {isEditing ? (
              <View style={styles.editingContainer}>
                <TextInput
                  style={[styles.captionInput, { color: textColor }]}
                  value={editedCaption}
                  onChangeText={setEditedCaption}
                  multiline
                  placeholder="Edit your caption..."
                  placeholderTextColor="#999"
                  autoFocus
                />
                <View style={styles.editActions}>
                  <CustomButton
                    title="Cancel"
                    onPress={handleCancelEdit}
                    variant="outline"
                    size="small"
                    style={styles.editButton}
                  />
                  <CustomButton
                    title="Save"
                    onPress={handleSaveCaption}
                    size="small"
                    style={styles.editButton}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.captionDisplay}>
                <Text style={[styles.captionText, { color: textColor }]}>
                  {displayCaption}
                </Text>
                <TouchableOpacity
                  onPress={handleEditCaption}
                  style={styles.editIconButton}
                >
                  <Ionicons name="pencil" size={20} color="#007AFF" />
                </TouchableOpacity>
              </View>
            )}

            {/* Action Buttons */}
            {!isEditing && (
              <View style={styles.actionButtons}>
                <CustomButton
                  title="Copy Caption"
                  onPress={handleCopyCaption}
                  variant="outline"
                  size="medium"
                  icon={<Ionicons name="copy" size={20} color="#007AFF" style={{ marginRight: 8 }} />}
                  style={styles.actionButton}
                />
                
                <CustomButton
                  title="Share"
                  onPress={handleShareImage}
                  variant="outline"
                  size="medium"
                  icon={<Ionicons name="share" size={20} color="#007AFF" style={{ marginRight: 8 }} />}
                  style={styles.actionButton}
                />
                
                <CustomButton
                  title="Save Image"
                  onPress={handleSaveImage}
                  variant="outline"
                  size="medium"
                  icon={<Ionicons name="download" size={20} color="#007AFF" style={{ marginRight: 8 }} />}
                  style={styles.actionButton}
                />
              </View>
            )}

            {/* Generate New Caption */}
            {(hasGenerated || cachedCaption) && !isEditing && (
              <CustomButton
                title="Generate New Caption"
                onPress={handleGenerateCaption}
                variant="secondary"
                size="medium"
                icon={<Ionicons name="refresh" size={20} color="#007AFF" style={{ marginRight: 8 }} />}
                style={styles.regenerateButton}
                loading={isLoading}
                disabled={isLoading}
              />
            )}
          </View>
        )}

        {/* Error Display */}
        {error && (
          <ErrorMessage
            message={error}
            onDismiss={() => setError(null)}
            onRetry={() => {
              setError(null);
              handleGenerateCaption();
            }}
          />
        )}
      </ScrollView>

      {/* Loading Overlay */}
      <LoadingOverlay
        visible={isLoading}
        message="Generating caption..."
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerSpacer: {
    width: 40,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  goBackButton: {
    marginTop: 20,
  },
  imageContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  image: {
    width: screenWidth - 40,
    height: (screenWidth - 40) * 0.75,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
  },
  generateSection: {
    padding: 20,
    alignItems: 'center',
  },
  helpText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    opacity: 0.7,
  },
  captionSection: {
    padding: 20,
  },
  captionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  captionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  cachedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cachedText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 4,
    fontWeight: '500',
  },
  editingContainer: {
    marginBottom: 20,
  },
  captionInput: {
    borderWidth: 1,
    borderColor: '#E5E5E7',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  editButton: {
    marginLeft: 12,
  },
  captionDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  captionText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    paddingRight: 12,
  },
  editIconButton: {
    padding: 4,
  },
  actionButtons: {
    marginBottom: 20,
  },
  actionButton: {
    marginBottom: 12,
  },
  regenerateButton: {
    marginTop: 8,
  },
});