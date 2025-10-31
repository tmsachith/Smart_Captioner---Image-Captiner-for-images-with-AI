import { useThemeColor } from '@/hooks/use-theme-color';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  style?: ViewStyle;
}

export function ErrorMessage({
  message,
  onRetry,
  onDismiss,
  style,
}: ErrorMessageProps) {
  const backgroundColor = useThemeColor(
    { light: '#FFEBEE', dark: '#3E1A1A' },
    'background'
  );

  const textColor = useThemeColor(
    { light: '#C62828', dark: '#EF5350' },
    'text'
  );

  const borderColor = useThemeColor(
    { light: '#E57373', dark: '#E57373' },
    'text'
  );

  return (
    <View style={[styles.container, { backgroundColor, borderColor }, style]}>
      <View style={styles.content}>
        <Ionicons 
          name="alert-circle" 
          size={24} 
          color={textColor} 
          style={styles.icon}
        />
        <Text style={[styles.message, { color: textColor }]}>
          {message}
        </Text>
      </View>
      
      <View style={styles.actions}>
        {onRetry && (
          <TouchableOpacity
            style={[styles.button, styles.retryButton]}
            onPress={onRetry}
          >
            <Text style={[styles.buttonText, { color: textColor }]}>
              Retry
            </Text>
          </TouchableOpacity>
        )}
        
        {onDismiss && (
          <TouchableOpacity
            style={[styles.button, styles.dismissButton]}
            onPress={onDismiss}
          >
            <Ionicons name="close" size={20} color={textColor} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    margin: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    marginRight: 12,
    marginTop: 2,
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  button: {
    padding: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  retryButton: {
    backgroundColor: 'transparent',
  },
  dismissButton: {
    backgroundColor: 'transparent',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});