import { useThemeColor } from '@/hooks/use-theme-color';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
  style?: ViewStyle;
}

export function LoadingOverlay({
  visible,
  message = 'Loading...',
  style,
}: LoadingOverlayProps) {
  const backgroundColor = useThemeColor(
    { light: 'rgba(0, 0, 0, 0.5)', dark: 'rgba(255, 255, 255, 0.1)' },
    'text'
  );

  const overlayBackgroundColor = useThemeColor(
    { light: '#FFFFFF', dark: '#1C1C1E' },
    'background'
  );

  const textColor = useThemeColor(
    { light: '#000000', dark: '#FFFFFF' },
    'text'
  );

  if (!visible) {
    return null;
  }

  return (
    <View style={[styles.overlay, { backgroundColor }, style]}>
      <View style={[styles.container, { backgroundColor: overlayBackgroundColor }]}>
        <ActivityIndicator size="large" color="#007AFF" />
        {message && (
          <Text style={[styles.message, { color: textColor }]}>
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});