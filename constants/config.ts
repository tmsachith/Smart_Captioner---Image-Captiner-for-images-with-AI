export const Config = {
  HUGGING_FACE_API_TOKEN: process.env.EXPO_PUBLIC_HUGGING_FACE_API_TOKEN || '',
  HUGGING_FACE_MODEL: process.env.EXPO_PUBLIC_HUGGING_FACE_MODEL || 'nlpconnect/vit-gpt2-image-captioning',
  HUGGING_FACE_API_BASE_URL: process.env.EXPO_PUBLIC_HUGGING_FACE_API_BASE_URL || 'https://api-inference.huggingface.co/models',
  MAX_HISTORY_ITEMS: parseInt(process.env.EXPO_PUBLIC_MAX_HISTORY_ITEMS || '50'),
  API_REQUEST_TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_REQUEST_TIMEOUT || '30000'),
};

export const STORAGE_KEYS = {
  HUGGING_FACE_TOKEN: 'hugging_face_token',
  CAPTION_HISTORY: 'caption_history',
  LAST_PHOTO_CAPTION: 'last_photo_caption',
};

export const DEFAULT_PROMPT = "Describe this image in one sentence, focusing on the main objects, actions, and scene context. Be objective and descriptive for accessibility purposes.";