# Smart Photo Caption Maker

A React Native mobile application that uses AI to generate descriptive, accessibility-friendly captions for photos. Users can take or select photos, generate captions using the Hugging Face image captioning model, edit the captions, and share them.

## Features

- 📸 **Take Photos**: Use device camera to capture images
- 🖼️ **Select Photos**: Choose images from device gallery
- 🤖 **AI Caption Generation**: Generate descriptive captions using Hugging Face's VIT-GPT2 model
- ✏️ **Edit Captions**: Manually edit and improve generated captions
- 📋 **Copy & Share**: Copy captions to clipboard or share photos with captions
- 💾 **History Management**: Local storage of caption history with editing capabilities
- ♿ **Accessibility**: Captions optimized for alt-text accessibility
- 🌙 **Dark Mode**: Full light and dark theme support
- 📱 **Cross-Platform**: Works on both Android and iOS

## Technical Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router with tab navigation
- **AI Model**: nlpconnect/vit-gpt2-image-captioning via Hugging Face Inference API
- **Storage**: AsyncStorage for history, SecureStore for API tokens
- **Image Handling**: Expo Image Picker, Media Library, Sharing
- **UI**: Custom components with theme support

## Prerequisites

Before running the app, make sure you have:

1. **Node.js** (v16 or later)
2. **Expo CLI**: `npm install -g @expo/cli`
3. **Hugging Face Account**: Free account at [huggingface.co](https://huggingface.co)
4. **Hugging Face API Token**: Get one from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd "Smart_Captioner"
npm install
```

### 2. Configure Environment

The app requires a Hugging Face API token. You can set this up in two ways:

#### Option A: Environment Variables (Recommended for development)
Create a `.env` file in the project root:

```env
EXPO_PUBLIC_HUGGING_FACE_API_TOKEN=your_token_here
EXPO_PUBLIC_HUGGING_FACE_MODEL=nlpconnect/vit-gpt2-image-captioning
EXPO_PUBLIC_HUGGING_FACE_API_BASE_URL=https://api-inference.huggingface.co/models
EXPO_PUBLIC_MAX_HISTORY_ITEMS=50
EXPO_PUBLIC_API_REQUEST_TIMEOUT=30000
```

#### Option B: In-App Configuration
- Launch the app
- On the home screen, tap "Configure API Token"
- Enter your Hugging Face API token

### 3. Getting a Hugging Face API Token

1. Go to [huggingface.co](https://huggingface.co) and create a free account
2. Navigate to [Settings → Access Tokens](https://huggingface.co/settings/tokens)
3. Click "New token"
4. Give it a name (e.g., "Smart Caption Maker")
5. Select "Read" permissions
6. Copy the generated token

### 4. Run the Application

#### Development Mode
```bash
# Start the development server
npx expo start

# For specific platforms
npx expo start --android  # Android emulator/device
npx expo start --ios      # iOS simulator/device
npx expo start --web      # Web browser
```

#### Using Expo Go App (Easiest)
1. Install Expo Go on your mobile device
2. Scan the QR code from the terminal
3. The app will load on your device

#### Using Emulators
- **Android**: Make sure Android Studio and an AVD are set up
- **iOS**: Make sure Xcode and iOS Simulator are installed (macOS only)

## App Structure

```
app/
├── (tabs)/
│   ├── index.tsx          # Home screen (photo capture/selection)
│   ├── explore.tsx        # History screen (caption management)
│   └── _layout.tsx        # Tab navigation configuration
├── photo-preview.tsx      # Photo preview and captioning screen
└── _layout.tsx           # Root layout

components/
├── ui/                   # Reusable UI components
│   ├── custom-button.tsx
│   ├── loading-overlay.tsx
│   └── error-message.tsx
└── [themed components]   # Theme-aware components

services/
├── huggingface.ts        # AI caption generation service
└── storage.ts           # Local data persistence

utils/
└── imageUtils.ts        # Image handling utilities

constants/
├── config.ts            # App configuration
└── theme.ts            # Theme definitions
```

## Usage

### Taking/Selecting Photos
1. Open the app and tap "Take Photo" or "Select Photo"
2. Capture a new image or select from gallery
3. The photo will open in the preview screen

### Generating Captions
1. In the photo preview, tap "Generate Caption"
2. Wait for the AI to analyze the image (~5 seconds)
3. The generated caption will appear below the photo

### Editing Captions
1. Tap the edit icon next to the caption
2. Modify the text as needed
3. Tap "Save" to store the edited version

### Managing History
1. Switch to the "History" tab
2. View all previously captioned images
3. Tap any item to view/edit again
4. Long press for selection mode to delete multiple items

### Sharing and Copying
- **Copy**: Tap the copy button to copy caption to clipboard
- **Share**: Use the share button to share via device sharing options
- **Save**: Save images to device gallery

## API Configuration

The app uses Hugging Face's Inference API with the following features:

- **Model**: `nlpconnect/vit-gpt2-image-captioning`
- **Rate Limiting**: 1 request per second to respect free tier limits
- **Caching**: Stores results locally to avoid redundant API calls
- **Error Handling**: Graceful fallbacks and user-friendly error messages

## Storage

### Local Storage
- **Caption History**: AsyncStorage (up to 50 items by default)
- **Last Photo**: Quick access to most recent caption
- **Settings**: User preferences and configuration

### Secure Storage
- **API Tokens**: Expo SecureStore for sensitive data
- **Encryption**: Platform-specific secure storage

## Troubleshooting

### Common Issues

1. **"API token not configured"**
   - Set up your Hugging Face API token as described above
   - Verify the token has correct permissions

2. **"Permission denied" for camera/photos**
   - Allow camera and photo library permissions in device settings
   - Restart the app after granting permissions

3. **"Network error" during caption generation**
   - Check internet connection
   - Verify API token is valid
   - Try again (API may be temporarily unavailable)

4. **App crashes on photo selection**
   - Ensure sufficient device storage
   - Try selecting smaller images
   - Restart the app

### Development Issues

1. **Module not found errors**
   ```bash
   npx expo install --fix
   ```

2. **Metro bundler issues**
   ```bash
   npx expo start --clear
   ```

3. **iOS build issues**
   ```bash
   cd ios && pod install && cd ..
   ```

## Building for Production

### Android APK
```bash
npx expo build:android
```

### iOS IPA
```bash
npx expo build:ios
```

### Expo Application Services (EAS)
```bash
npm install -g eas-cli
eas build --platform all
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with detailed information

## Acknowledgments

- Hugging Face for providing the image captioning model
- Expo team for the excellent development platform
- React Native community for the ecosystem