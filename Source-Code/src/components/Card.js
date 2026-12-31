import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { cards, spacing, typography, commonStyles } from '../theme/theme';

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
  style,
  ...props
}) {
  const cardStyle =
    tint && cards.tinted[tint]
      ? cards.tinted[tint]
      : cards[variant] || cards.default;

  const Wrapper = onPress ? TouchableOpacity : View;
  const wrapperProps = onPress ? { activeOpacity: 0.85, onPress } : {};

  const hasHeader = title || subtitle || headerRight;

  return (
    <Wrapper style={[cardStyle, style]} {...wrapperProps} {...props}>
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
