import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CustomButton } from '@/components/ui/custom-button';
import { ErrorMessage } from '@/components/ui/error-message';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

import { useThemeColor } from '@/hooks/use-theme-color';
import { CaptionHistoryItem, StorageService } from '@/services/storage';
import { copyToClipboard, shareImageWithCaption } from '@/utils/imageUtils';

export default function HistoryScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<CaptionHistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const backgroundColor = useThemeColor(
    { light: '#F2F2F7', dark: '#000000' },
    'background'
  );

  const textColor = useThemeColor(
    { light: '#000000', dark: '#FFFFFF' },
    'text'
  );

  const storageService = StorageService.getInstance();

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    try {
      setError(null);
      setIsLoading(true);
      
      const historyData = await storageService.getCaptionHistory();
      setHistory(historyData);
    } catch (error) {
      console.error('Error loading history:', error);
      setError('Failed to load caption history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleItemPress = (item: CaptionHistoryItem) => {
    if (isSelectionMode) {
      toggleItemSelection(item.id);
    } else {
      // Navigate to photo preview with this image
      router.push({
        pathname: '/photo-preview',
        params: { imageUri: item.imageUri }
      });
    }
  };

  const handleItemLongPress = (item: CaptionHistoryItem) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true);
      setSelectedItems(new Set([item.id]));
    }
  };

  const toggleItemSelection = (itemId: string) => {
    const newSelection = new Set(selectedItems);
    if (newSelection.has(itemId)) {
      newSelection.delete(itemId);
    } else {
      newSelection.add(itemId);
    }
    setSelectedItems(newSelection);
    
    if (newSelection.size === 0) {
      setIsSelectionMode(false);
    }
  };

  const handleCopyCaption = async (item: CaptionHistoryItem) => {
    const caption = item.editedCaption || item.originalCaption;
    try {
      await copyToClipboard(caption);
    } catch (error) {
      Alert.alert('Error', 'Failed to copy caption');
    }
  };

  const handleShareImage = async (item: CaptionHistoryItem) => {
    const caption = item.editedCaption || item.originalCaption;
    try {
      await shareImageWithCaption(item.imageUri, caption);
    } catch (error) {
      Alert.alert('Error', 'Failed to share image');
    }
  };

  const handleDeleteSelected = () => {
    if (selectedItems.size === 0) return;

    Alert.alert(
      'Delete Items',
      `Are you sure you want to delete ${selectedItems.size} item(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: confirmDeleteSelected,
        },
      ]
    );
  };

  const confirmDeleteSelected = async () => {
    try {
      setIsLoading(true);
      
      for (const itemId of selectedItems) {
        await storageService.deleteCaptionFromHistory(itemId);
      }
      
      setSelectedItems(new Set());
      setIsSelectionMode(false);
      await loadHistory();
      
      Alert.alert('Success', 'Items deleted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to delete items');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all caption history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: confirmClearHistory,
        },
      ]
    );
  };

  const confirmClearHistory = async () => {
    try {
      setIsLoading(true);
      await storageService.clearCaptionHistory();
      setHistory([]);
      Alert.alert('Success', 'History cleared successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedItems(new Set());
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderHistoryItem = ({ item }: { item: CaptionHistoryItem }) => {
    const isSelected = selectedItems.has(item.id);
    const caption = item.editedCaption || item.originalCaption;
    
    return (
      <TouchableOpacity
        style={[
          styles.historyItem,
          isSelected && styles.selectedItem,
        ]}
        onPress={() => handleItemPress(item)}
        onLongPress={() => handleItemLongPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.itemContent}>
          <Image
            source={{ uri: item.imageUri }}
            style={styles.itemImage}
            contentFit="cover"
          />
          
          <View style={styles.itemDetails}>
            <Text numberOfLines={3} style={[styles.itemCaption, { color: textColor }]}>
              {caption}
            </Text>
            
            <View style={styles.itemMeta}>
              <Text style={styles.itemTimestamp}>
                {formatTimestamp(item.timestamp)}
              </Text>
              {item.isEdited && (
                <View style={styles.editedBadge}>
                  <Ionicons name="pencil" size={12} color="#007AFF" />
                  <Text style={styles.editedText}>Edited</Text>
                </View>
              )}
            </View>
          </View>
        </View>
        
        {isSelectionMode && (
          <View style={styles.selectionIndicator}>
            <Ionicons
              name={isSelected ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={isSelected ? "#007AFF" : "#999"}
            />
          </View>
        )}
        
        {!isSelectionMode && (
          <View style={styles.itemActions}>
            <TouchableOpacity
              onPress={() => handleCopyCaption(item)}
              style={styles.actionButton}
            >
              <Ionicons name="copy" size={20} color="#007AFF" />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => handleShareImage(item)}
              style={styles.actionButton}
            >
              <Ionicons name="share" size={20} color="#007AFF" />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const ListEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="images-outline" size={64} color="#999" />
      <Text style={[styles.emptyTitle, { color: textColor }]}>
        No Caption History
      </Text>
      <Text style={styles.emptyDescription}>
        Take or select photos and generate captions to see them here
      </Text>
      <CustomButton
        title="Take Photo"
        onPress={() => router.push('/')}
        style={styles.emptyButton}
        icon={<Ionicons name="camera" size={20} color="white" style={{ marginRight: 8 }} />}
      />
    </View>
  );

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      {/* Header */}
      <View style={styles.header}>
        {isSelectionMode ? (
          <View style={styles.selectionHeader}>
            <TouchableOpacity onPress={handleExitSelectionMode}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            
            <Text style={[styles.selectionCount, { color: textColor }]}>
              {selectedItems.size} selected
            </Text>
            
            <TouchableOpacity onPress={handleDeleteSelected}>
              <Ionicons name="trash" size={24} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.normalHeader}>
            <ThemedText type="title" style={styles.title}>
              Caption History
            </ThemedText>
            
            {history.length > 0 && (
              <TouchableOpacity onPress={handleClearHistory}>
                <Text style={styles.clearAllText}>Clear All</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* History List */}
      <FlatList
        data={history}
        renderItem={renderHistoryItem}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
        ListEmptyComponent={ListEmptyComponent}
        showsVerticalScrollIndicator={false}
      />

      {/* Error Display */}
      {error && (
        <ErrorMessage
          message={error}
          onDismiss={() => setError(null)}
          onRetry={loadHistory}
        />
      )}

      {/* Loading Overlay */}
      <LoadingOverlay
        visible={isLoading && !refreshing}
        message="Loading history..."
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  normalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  clearAllText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '500',
  },
  cancelText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  selectionCount: {
    fontSize: 16,
    fontWeight: '500',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  selectedItem: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  itemContent: {
    flexDirection: 'row',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 16,
  },
  itemDetails: {
    flex: 1,
  },
  itemCaption: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemTimestamp: {
    fontSize: 12,
    color: '#999',
  },
  editedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  editedText: {
    fontSize: 10,
    color: '#007AFF',
    marginLeft: 2,
    fontWeight: '500',
  },
  selectionIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  itemActions: {
    flexDirection: 'row',
    position: 'absolute',
    top: 16,
    right: 16,
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  emptyButton: {
    marginTop: 16,
  },
});
