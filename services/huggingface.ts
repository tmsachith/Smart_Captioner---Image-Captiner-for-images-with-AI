import * as SecureStore from 'expo-secure-store';
import { Config, STORAGE_KEYS } from '../constants/config';

export interface CaptionResponse {
  generated_text: string;
}

export interface CaptionError {
  error: string;
  message?: string;
}

/**
 * Service for interacting with Hugging Face Image Captioning API
 */
export class HuggingFaceService {
  private static instance: HuggingFaceService;
  private apiToken: string | null = null;
  private requestQueue: Promise<any>[] = [];
  private lastRequestTime = 0;
  private readonly minRequestInterval = 1000; // 1 second between requests

  static getInstance(): HuggingFaceService {
    if (!HuggingFaceService.instance) {
      HuggingFaceService.instance = new HuggingFaceService();
    }
    return HuggingFaceService.instance;
  }

  /**
   * Initialize the service with API token
   */
  async initialize(): Promise<void> {
    try {
      this.apiToken = await SecureStore.getItemAsync(STORAGE_KEYS.HUGGING_FACE_TOKEN);
      if (!this.apiToken) {
        throw new Error('Hugging Face API token not found. Please set it in the app settings.');
      }
    } catch (error) {
      console.error('Failed to initialize HuggingFaceService:', error);
      throw error;
    }
  }

  /**
   * Set the API token and store it securely
   */
  async setApiToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.HUGGING_FACE_TOKEN, token);
      this.apiToken = token;
    } catch (error) {
      console.error('Failed to store API token:', error);
      throw error;
    }
  }

  /**
   * Check if API token is configured
   */
  isConfigured(): boolean {
    return !!this.apiToken;
  }

  /**
   * Throttle requests to respect API limits
   */
  private async throttleRequest(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.minRequestInterval) {
      const delay = this.minRequestInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Convert image URI to base64
   */
  private async imageUriToBase64(uri: string): Promise<string> {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          // Remove data:image/jpeg;base64, prefix if present
          const base64Data = base64.split(',')[1] || base64;
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Failed to convert image to base64:', error);
      throw new Error('Failed to process image');
    }
  }

  /**
   * Generate caption for an image
   */
  async generateCaption(imageUri: string, customPrompt?: string): Promise<string> {
    if (!this.apiToken) {
      await this.initialize();
    }

    await this.throttleRequest();

    try {
      // Convert image to base64
      const base64Image = await this.imageUriToBase64(imageUri);
      
      const url = `${Config.HUGGING_FACE_API_BASE_URL}/${Config.HUGGING_FACE_MODEL}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: base64Image,
          parameters: {
            max_length: 100,
            min_length: 10,
            do_sample: true,
            temperature: 0.7,
          },
        }),
        signal: AbortSignal.timeout(Config.API_REQUEST_TIMEOUT),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || 
          `API request failed with status ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();
      
      // Handle different response formats
      let caption = '';
      if (Array.isArray(data) && data.length > 0) {
        caption = data[0].generated_text || '';
      } else if (data.generated_text) {
        caption = data.generated_text;
      } else {
        throw new Error('Unexpected response format from API');
      }

      if (!caption) {
        throw new Error('No caption generated');
      }

      // Clean up the caption
      caption = this.cleanCaption(caption);
      
      return caption;
    } catch (error) {
      console.error('Caption generation failed:', error);
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your internet connection.');
      }
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      
      throw error instanceof Error ? error : new Error('Failed to generate caption');
    }
  }

  /**
   * Clean and format the generated caption
   */
  private cleanCaption(caption: string): string {
    // Remove extra whitespace and ensure proper sentence formatting
    let cleaned = caption.trim();
    
    // Ensure the caption starts with a capital letter
    if (cleaned.length > 0) {
      cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    
    // Ensure the caption ends with proper punctuation
    if (cleaned.length > 0 && !cleaned.match(/[.!?]$/)) {
      cleaned += '.';
    }
    
    return cleaned;
  }

  /**
   * Test the API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      if (!this.apiToken) {
        return false;
      }

      const url = `${Config.HUGGING_FACE_API_BASE_URL}/${Config.HUGGING_FACE_MODEL}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
        signal: AbortSignal.timeout(10000),
      });

      return response.ok;
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }
}