import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Config, STORAGE_KEYS } from '../constants/config';

export interface CaptionHistoryItem {
  id: string;
  imageUri: string;
  originalCaption: string;
  editedCaption?: string;
  timestamp: number;
  isEdited: boolean;
}

export interface PhotoCaptionData {
  imageUri: string;
  caption: string;
  timestamp: number;
}

/**
 * Service for managing local storage of captions and app data
 */
export class StorageService {
  private static instance: StorageService;

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  /**
   * Save Hugging Face API token securely
   */
  async saveApiToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.HUGGING_FACE_TOKEN, token);
    } catch (error) {
      console.error('Failed to save API token:', error);
      throw new Error('Failed to save API token');
    }
  }

  /**
   * Get Hugging Face API token
   */
  async getApiToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.HUGGING_FACE_TOKEN);
    } catch (error) {
      console.error('Failed to get API token:', error);
      return null;
    }
  }

  /**
   * Remove API token
   */
  async removeApiToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.HUGGING_FACE_TOKEN);
    } catch (error) {
      console.error('Failed to remove API token:', error);
    }
  }

  /**
   * Save caption history item
   */
  async saveCaptionHistory(item: Omit<CaptionHistoryItem, 'id' | 'timestamp'>): Promise<void> {
    try {
      const history = await this.getCaptionHistory();
      
      const newItem: CaptionHistoryItem = {
        ...item,
        id: Date.now().toString() + Math.random().toString(36),
        timestamp: Date.now(),
      };

      // Add to beginning of array
      history.unshift(newItem);

      // Keep only the most recent items
      const trimmedHistory = history.slice(0, Config.MAX_HISTORY_ITEMS);

      await AsyncStorage.setItem(
        STORAGE_KEYS.CAPTION_HISTORY,
        JSON.stringify(trimmedHistory)
      );
    } catch (error) {
      console.error('Failed to save caption history:', error);
      throw new Error('Failed to save caption history');
    }
  }

  /**
   * Get caption history
   */
  async getCaptionHistory(): Promise<CaptionHistoryItem[]> {
    try {
      const historyJson = await AsyncStorage.getItem(STORAGE_KEYS.CAPTION_HISTORY);
      if (!historyJson) {
        return [];
      }

      const history: CaptionHistoryItem[] = JSON.parse(historyJson);
      return history.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('Failed to get caption history:', error);
      return [];
    }
  }

  /**
   * Update caption in history
   */
  async updateCaptionInHistory(id: string, editedCaption: string): Promise<void> {
    try {
      const history = await this.getCaptionHistory();
      const itemIndex = history.findIndex(item => item.id === id);
      
      if (itemIndex === -1) {
        throw new Error('Caption not found in history');
      }

      history[itemIndex] = {
        ...history[itemIndex],
        editedCaption,
        isEdited: true,
      };

      await AsyncStorage.setItem(
        STORAGE_KEYS.CAPTION_HISTORY,
        JSON.stringify(history)
      );
    } catch (error) {
      console.error('Failed to update caption:', error);
      throw new Error('Failed to update caption');
    }
  }

  /**
   * Delete caption from history
   */
  async deleteCaptionFromHistory(id: string): Promise<void> {
    try {
      const history = await this.getCaptionHistory();
      const filteredHistory = history.filter(item => item.id !== id);

      await AsyncStorage.setItem(
        STORAGE_KEYS.CAPTION_HISTORY,
        JSON.stringify(filteredHistory)
      );
    } catch (error) {
      console.error('Failed to delete caption:', error);
      throw new Error('Failed to delete caption');
    }
  }

  /**
   * Clear all caption history
   */
  async clearCaptionHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CAPTION_HISTORY);
    } catch (error) {
      console.error('Failed to clear caption history:', error);
      throw new Error('Failed to clear caption history');
    }
  }

  /**
   * Save last photo caption for quick access
   */
  async saveLastPhotoCaption(data: PhotoCaptionData): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.LAST_PHOTO_CAPTION,
        JSON.stringify(data)
      );
    } catch (error) {
      console.error('Failed to save last photo caption:', error);
    }
  }

  /**
   * Get last photo caption
   */
  async getLastPhotoCaption(): Promise<PhotoCaptionData | null> {
    try {
      const dataJson = await AsyncStorage.getItem(STORAGE_KEYS.LAST_PHOTO_CAPTION);
      if (!dataJson) {
        return null;
      }

      return JSON.parse(dataJson);
    } catch (error) {
      console.error('Failed to get last photo caption:', error);
      return null;
    }
  }

  /**
   * Check if photo already has a cached caption
   */
  async getCachedCaption(imageUri: string): Promise<string | null> {
    try {
      const lastPhoto = await this.getLastPhotoCaption();
      if (lastPhoto && lastPhoto.imageUri === imageUri) {
        return lastPhoto.caption;
      }

      // Check in history
      const history = await this.getCaptionHistory();
      const historyItem = history.find(item => item.imageUri === imageUri);
      if (historyItem) {
        return historyItem.editedCaption || historyItem.originalCaption;
      }

      return null;
    } catch (error) {
      console.error('Failed to get cached caption:', error);
      return null;
    }
  }

  /**
   * Get storage usage statistics
   */
  async getStorageStats(): Promise<{
    historyCount: number;
    hasApiToken: boolean;
    hasLastPhoto: boolean;
  }> {
    try {
      const [history, hasToken, lastPhoto] = await Promise.all([
        this.getCaptionHistory(),
        this.getApiToken(),
        this.getLastPhotoCaption(),
      ]);

      return {
        historyCount: history.length,
        hasApiToken: !!hasToken,
        hasLastPhoto: !!lastPhoto,
      };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      return {
        historyCount: 0,
        hasApiToken: false,
        hasLastPhoto: false,
      };
    }
  }

  /**
   * Export caption history for backup
   */
  async exportHistory(): Promise<string> {
    try {
      const history = await this.getCaptionHistory();
      return JSON.stringify(history, null, 2);
    } catch (error) {
      console.error('Failed to export history:', error);
      throw new Error('Failed to export history');
    }
  }

  /**
   * Import caption history from backup
   */
  async importHistory(historyJson: string): Promise<void> {
    try {
      const importedHistory: CaptionHistoryItem[] = JSON.parse(historyJson);
      
      // Validate the imported data
      if (!Array.isArray(importedHistory)) {
        throw new Error('Invalid history format');
      }

      const existingHistory = await this.getCaptionHistory();
      const mergedHistory = [...importedHistory, ...existingHistory];
      
      // Remove duplicates based on image URI and timestamp
      const uniqueHistory = mergedHistory.filter((item, index, arr) => 
        arr.findIndex(other => 
          other.imageUri === item.imageUri && other.timestamp === item.timestamp
        ) === index
      );

      // Sort by timestamp and limit to max items
      const sortedHistory = uniqueHistory
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, Config.MAX_HISTORY_ITEMS);

      await AsyncStorage.setItem(
        STORAGE_KEYS.CAPTION_HISTORY,
        JSON.stringify(sortedHistory)
      );
    } catch (error) {
      console.error('Failed to import history:', error);
      throw new Error('Failed to import history');
    }
  }
}