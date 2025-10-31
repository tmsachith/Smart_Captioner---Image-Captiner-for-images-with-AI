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

export interface AppState {
  selectedImage: string | null;
  currentCaption: string;
  isLoading: boolean;
  error: string | null;
  isApiConfigured: boolean;
}

export type CaptionStyle = 'formal' | 'casual' | 'short' | 'long';

export interface CaptionOptions {
  style: CaptionStyle;
  includeDetails: boolean;
}