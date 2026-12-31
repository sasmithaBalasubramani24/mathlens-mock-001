import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Icon } from '../components';
import {
  colors,
  spacing,
  typography,
  radius,
  shadows,
  commonStyles,
} from '../theme/theme';

const HIGHLIGHTS = [
  {
    symbol: '∑',
    label: 'Step-by-step',
    tint: 'indigo',
    accent: colors.primary,
  },
  {
    symbol: 'π',
    label: 'Clear concepts',
    tint: 'teal',
    accent: colors.teal,
  },
  {
    symbol: '√',
    label: 'Practice daily',
    tint: 'amber',
    accent: colors.accentDark,
  },
];

/**
 * MathLens Welcome Screen featuring logo, tagline, feature highlights,
 * and Login / Register actions.
 */
export default function WelcomeScreen({
  navigation,
  onLoginPress,
  onRegisterPress,
}) {
  const handleLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Login');
    }
  };

  const handleRegister = () => {
    if (onRegisterPress) {
      onRegisterPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Register');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          commonStyles.screenContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Decorative top background accents */}
        <View style={styles.heroWrapper}>
          <View style={[styles.decorBubble, styles.decorTopLeft]}>
            <Text style={[styles.decorSymbol, { color: colors.secondary }]}>
              +
            </Text>
          </View>
          <View style={[styles.decorBubble, styles.decorTopRight]}>
            <Text style={[styles.decorSymbol, { color: colors.teal }]}>
              ×
            </Text>
          </View>
          <View style={[styles.decorBubble, styles.decorBottomRight]}>
            <Text style={[styles.decorSymbol, { color: colors.purple }]}>
              ÷
            </Text>
          </View>

          {/* MathLens Logo */}
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Text style={styles.logoSymbol}>∑x</Text>
              <View style={styles.lensDot} />
            </View>
          </View>

          <View style={styles.brandRow}>
            <Text style={[typography.h1, styles.brandMath]}>Math</Text>
            <Text style={[typography.h1, styles.brandLens]}>Lens</Text>
          </View>

          {/* Tagline */}
          <View style={[commonStyles.badge, styles.taglineBadge]}>
            <Text style={[typography.subtitle, styles.taglineText]}>
              learn maths step by step
            </Text>
          </View>
        </View>

        {/* Student-friendly highlight cards */}
        <View style={styles.highlightsRow}>
          {HIGHLIGHTS.map((item) => (
            <Card
              key={item.label}
              tint={item.tint}
              style={styles.highlightCard}
            >
              <Text style={[styles.highlightSymbol, { color: item.accent }]}>
                {item.symbol}
              </Text>
              <Text style={[typography.caption, styles.highlightLabel]}>
                {item.label}
              </Text>
            </Card>
          ))}
        </View>

        {/* Intro message */}
        <Card variant="elevated" style={styles.welcomeCard}>
          <Text style={[typography.h3, styles.welcomeTitle]}>
            Ready to solve smarter?
          </Text>
          <Text style={[typography.bodySmall, styles.welcomeBody]}>
            Break down tricky equations, explore visual solutions, and build
            confidence one step at a time.
          </Text>
        </Card>

        {/* Action buttons */}
        <View style={styles.actions}>
          <Button
            title="Login"
            variant="primary"
            size="lg"
            pill
            fullWidth
            leftIcon={<Icon name="log-in-outline" color={colors.textInverse} />}
            onPress={handleLogin}
            style={styles.loginButton}
          />
          <Button
            title="Register"
            variant="outline"
            size="lg"
            pill
            fullWidth
            leftIcon={<Icon name="person-add-outline" color={colors.primary} />}
            onPress={handleRegister}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  heroWrapper: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    position: 'relative',
  },
  decorBubble: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  decorTopLeft: {
    top: 8,
    left: 12,
    backgroundColor: colors.secondarySoft,
  },
  decorTopRight: {
    top: 4,
    right: 16,
    backgroundColor: colors.tealSoft,
  },
  decorBottomRight: {
    bottom: 24,
    right: 28,
    backgroundColor: colors.purpleSoft,
  },
  decorSymbol: {
    fontSize: 22,
    fontWeight: '800',
  },
  logoOuter: {
    width: 112,
    height: 112,
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    ...shadows.primaryGlow,
  },
  logoInner: {
    width: 84,
    height: 84,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoSymbol: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: -1,
  },
  lensDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  brandMath: {
    color: colors.primaryDark,
    fontSize: 36,
  },
  brandLens: {
    color: colors.secondary,
    fontSize: 36,
  },
  taglineBadge: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderWidth: 1,
    borderColor: '#FFE8A3',
  },
  taglineText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  highlightsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  highlightCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  highlightSymbol: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  highlightLabel: {
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  welcomeCard: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  welcomeTitle: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  welcomeBody: {
    textAlign: 'center',
  },
  actions: {
    gap: spacing.itemGap,
  },
  loginButton: {
    marginBottom: spacing.xs,
  },
});
