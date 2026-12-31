import React, { useRef } from 'react';
import {
  Animated,
  Platform,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { cards, spacing, typography, commonStyles } from '../theme/theme';

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

/**
 * Reusable themed card component.
 * Supports default, elevated, outlined, highlight, and colourful tinted variants.
 */
export default function Card({
  children,
  variant = 'default',
  tint = null,
  title,
  subtitle,
  headerRight = null,
  onPress,
  accessibilityLabel,
  style,
  ...props
}) {
  const cardStyle =
    tint && cards.tinted[tint]
      ? cards.tinted[tint]
      : cards[variant] || cards.default;

  const Wrapper = onPress ? AnimatedTouchableOpacity : View;
  const scale = useRef(new Animated.Value(1)).current;
  const animateScale = (toValue) => {
    Animated.spring(scale, {
      toValue,
      speed: 24,
      bounciness: 4,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };
  const wrapperProps = onPress
    ? {
        activeOpacity: 0.9,
        onPress,
        onPressIn: () => animateScale(0.985),
        onPressOut: () => animateScale(1),
        accessibilityRole: 'button',
        accessibilityLabel: accessibilityLabel || title || subtitle || 'Open card',
      }
    : {};

  const hasHeader = title || subtitle || headerRight;

  return (
    <Wrapper
      style={[
        cardStyle,
        style,
        onPress ? { transform: [{ scale }] } : null,
      ]}
      {...wrapperProps}
      {...props}
    >
      {hasHeader ? (
        <View style={[commonStyles.rowBetween, styles.header]}>
          <View style={styles.headerText}>
            {title ? <Text style={typography.h3}>{title}</Text> : null}
            {subtitle ? (
              <Text style={[typography.bodySmall, styles.subtitle]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {headerRight ? <View>{headerRight}</View> : null}
        </View>
      ) : null}
      {children}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.sm + 2,
    alignItems: 'flex-start',
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xxs,
  },
});
