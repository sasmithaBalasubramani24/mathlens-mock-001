import React, { useRef } from 'react';
import {
  Animated,
  Platform,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  View,
  StyleSheet,
} from 'react-native';
import { buttons, colors, typography, spacing } from '../theme/theme';

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

/**
 * Reusable themed button component.
 * Supports all variants and sizes defined in src/theme/theme.js.
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  pill = false,
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  style,
  textStyle,
  accessibilityLabel,
  onPressIn,
  onPressOut,
  ...props
}) {
  const variantConfig = buttons.variants[variant] || buttons.variants.primary;
  const sizeConfig = buttons.sizes[size] || buttons.sizes.md;
  const { textColor, ...variantStyle } = variantConfig;
  const isDisabled = disabled || loading;
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue) => {
    Animated.spring(scale, {
      toValue,
      speed: 24,
      bounciness: 4,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <AnimatedTouchableOpacity
      activeOpacity={0.88}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={(event) => {
        if (!isDisabled) animateScale(0.97);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateScale(1);
        onPressOut?.(event);
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      style={[
        styles.base,
        variantStyle,
        sizeConfig,
        pill && buttons.pill,
        fullWidth && styles.fullWidth,
        isDisabled && buttons.disabled,
        { transform: [{ scale }] },
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.content}>
          {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
          {title ? (
            <Text
              style={[
                typography.button,
                { color: textColor },
                size === 'sm' && styles.smallText,
                textStyle,
              ]}
            >
              {title}
            </Text>
          ) : null}
          {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
        </View>
      )}
    </AnimatedTouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
  smallText: {
    fontSize: 14,
  },
});
