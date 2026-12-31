import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  colors,
  spacing,
  typography,
  radius,
  shadows,
  commonStyles,
} from '../theme/theme';

/**
 * Reusable screen or section header component.
 * Supports back action, badge, subtitle, right action, and primary/default/transparent variants.
 */
export default function Header({
  title,
  subtitle,
  badge,
  onBackPress,
  leftAction = null,
  rightAction = null,
  variant = 'default',
  style,
}) {
  const isPrimary = variant === 'primary';
  const isTransparent = variant === 'transparent';

  return (
    <View
      style={[
        styles.container,
        isPrimary && styles.primaryContainer,
        isTransparent && styles.transparentContainer,
        style,
      ]}
    >
      <View style={commonStyles.rowBetween}>
        <View style={styles.leftSlot}>
          {leftAction ? (
            leftAction
          ) : onBackPress ? (
            <TouchableOpacity
              onPress={onBackPress}
              activeOpacity={0.75}
              style={[
                styles.backButton,
                isPrimary && styles.primaryBackButton,
              ]}
            >
              <Text
                style={[
                  styles.backArrow,
                  isPrimary && { color: colors.textInverse },
                ]}
              >
                ←
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.titleSlot}>
          {badge ? (
            <View
              style={[
                commonStyles.badge,
                styles.badge,
                isPrimary && styles.primaryBadge,
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  isPrimary && { color: colors.textInverse },
                ]}
              >
                {badge}
              </Text>
            </View>
          ) : null}

          {title ? (
            <Text
              numberOfLines={1}
              style={[
                typography.h2,
                styles.title,
                isPrimary && { color: colors.textInverse },
              ]}
            >
              {title}
            </Text>
          ) : null}

          {subtitle ? (
            <Text
              numberOfLines={2}
              style={[
                typography.bodySmall,
                styles.subtitle,
                isPrimary && { color: colors.primarySoft },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.rightSlot}>{rightAction}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  primaryContainer: {
    backgroundColor: colors.primary,
    borderBottomWidth: 0,
    ...shadows.primaryGlow,
  },
  transparentContainer: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    ...shadows.none,
  },
  leftSlot: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  titleSlot: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  rightSlot: {
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBackButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  backArrow: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  badge: {
    marginBottom: spacing.xs,
  },
  primaryBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  title: {
    fontSize: 22,
  },
  subtitle: {
    marginTop: spacing.xxs,
  },
});
