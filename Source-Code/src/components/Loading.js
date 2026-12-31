import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, spacing, typography, radius, shadows } from '../theme/theme';

/**
 * Reusable loading indicator with optional message and fullScreen overlay mode.
 */
export default function Loading({
  message = 'Loading...',
  size = 'large',
  color = colors.primary,
  fullScreen = false,
  style,
}) {
  const content = (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message || 'Loading'}
      style={[styles.card, style]}
    >
      <ActivityIndicator
        size={size}
        color={color}
        accessibilityLabel={message || 'Loading'}
      />
      {message ? (
        <Text style={[typography.bodySmall, styles.message]}>{message}</Text>
      ) : null}
    </View>
  );

  if (fullScreen) {
    return <View style={styles.fullScreen}>{content}</View>;
  }

  return <View style={styles.inline}>{content}</View>;
}

/**
 * Lightweight skeleton placeholder block for loading states.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = radius.sm,
  style,
}) {
  return (
    <View
      style={[
        styles.skeleton,
        { width, height, borderRadius },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  fullScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.screenPadding,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  message: {
    marginTop: spacing.sm + 2,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  skeleton: {
    backgroundColor: colors.surfaceAlt,
  },
});
