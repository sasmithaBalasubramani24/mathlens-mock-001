import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Header, Card, Button } from '../components';
import { useAuth } from '../context/AuthContext';
import { getLearningProgress } from '../services/learningProgress';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const FEATURE_CARDS = [
  {
    id: 'scan',
    title: 'Scan Problem',
    subtitle: 'Snap a photo to get step-by-step help',
    symbol: '📷',
    badge: 'Camera',
    tint: 'indigo',
    accent: colors.primaryDark,
    routeName: 'ScanProblem',
    callbackProp: 'onScanPress',
  },
  {
    id: 'practice',
    title: 'Practice Maths',
    subtitle: 'Sharpen skills with quick topic drills',
    symbol: '✏️',
    badge: 'Quiz',
    tint: 'teal',
    accent: colors.teal,
    routeName: 'PracticeMaths',
    callbackProp: 'onPracticePress',
  },
  {
    id: 'history',
    title: 'Learning History',
    subtitle: 'Review past equations and solutions',
    symbol: '🕘',
    badge: 'Recent',
    tint: 'purple',
    accent: colors.purple,
    routeName: 'LearningHistory',
    callbackProp: 'onHistoryPress',
  },
  {
    id: 'progress',
    title: 'My Progress',
    subtitle: 'Track streaks, accuracy & mastered topics',
    symbol: '📈',
    badge: 'Stats',
    tint: 'amber',
    accent: colors.accentDark,
    routeName: 'MyProgress',
    callbackProp: 'onProgressPress',
  },
];

/**
 * MathLens Student Dashboard Screen with greeting, student data summary,
 * and feature cards: Scan Problem, Practice Maths, Learning History, and My Progress.
 */
export default function DashboardScreen({
  navigation,
  route,
  onLogout,
  onScanPress,
  onPracticePress,
  onHistoryPress,
  onProgressPress,
}) {
  const { user, logout } = useAuth();
  const userName = user?.name || route?.params?.name || 'Student';
  const greeting = getTimeGreeting();
  const [learningProgress, setLearningProgress] = useState({
    hintsUsed: 0,
    answersRevealed: 0,
    records: [],
  });

  useEffect(() => {
    let isMounted = true;
    const loadProgress = () => {
      getLearningProgress()
        .then((progress) => {
          if (isMounted) setLearningProgress(progress);
        })
        .catch(() => {});
    };

    loadProgress();
    const unsubscribe = navigation?.addListener?.('focus', loadProgress);

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, [navigation]);

  const studentStats = [
    {
      label: 'Answers Revealed',
      value: String(learningProgress.answersRevealed),
      color: colors.primary,
    },
    {
      label: 'Hints Used',
      value: String(learningProgress.hintsUsed),
      color: colors.secondary,
    },
    {
      label: 'Questions Tried',
      value: String(learningProgress.records.length),
      color: colors.teal,
    },
  ];

  const callbacks = {
    onScanPress,
    onPracticePress,
    onHistoryPress,
    onProgressPress,
  };

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    } else {
      await logout();
    }
  };

  const handleFeaturePress = (feature) => {
    const customHandler = callbacks[feature.callbackProp];
    if (customHandler) {
      customHandler();
    } else if (navigation?.navigate) {
      navigation.navigate(feature.routeName);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title={`${greeting}, ${userName}!`}
        subtitle="Ready to learn maths step by step?"
        badge="MathLens"
        variant="primary"
        rightAction={
          <Button
            title="Logout"
            variant="soft"
            size="sm"
            pill
            onPress={handleLogout}
          />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Student Data & Weekly Progress Card */}
        <Card variant="elevated" style={styles.summaryCard}>
          <View style={[commonStyles.rowBetween, styles.summaryHeader]}>
            <View>
              <Text style={typography.label}>Student Snapshot</Text>
              <Text style={[typography.h3, styles.summaryTitle]}>
                This Week&apos;s Learning Data
              </Text>
            </View>
            <View style={commonStyles.badge}>
              <Text style={commonStyles.badgeText}>65% Goal</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            {studentStats.map((stat) => (
              <View key={stat.label} style={styles.statBox}>
                <Text style={[styles.statValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text style={typography.caption}>{stat.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[typography.bodySmall, styles.progressLabel]}>
            13 of 20 weekly practice problems completed
          </Text>
          <View style={commonStyles.progressTrack}>
            <View style={[commonStyles.progressFill, { width: '65%' }]} />
          </View>
        </Card>

        {/* Feature Cards */}
        <Text style={[typography.h3, styles.sectionTitle]}>
          What would you like to do?
        </Text>

        <View style={styles.featuresGrid}>
          {FEATURE_CARDS.map((feature) => (
            <Card
              key={feature.id}
              tint={feature.tint}
              onPress={() => handleFeaturePress(feature)}
              style={styles.featureCard}
            >
              <View style={commonStyles.rowBetween}>
                <View style={styles.symbolBadge}>
                  <Text style={styles.featureSymbol}>{feature.symbol}</Text>
                </View>
                <View style={styles.miniTag}>
                  <Text style={[styles.miniTagText, { color: feature.accent }]}>
                    {feature.badge}
                  </Text>
                </View>
              </View>

              <View style={styles.featureBody}>
                <Text style={[typography.h3, styles.featureTitle]}>
                  {feature.title}
                </Text>
                <Text style={typography.bodySmall}>{feature.subtitle}</Text>
              </View>
            </Card>
          ))}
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
    padding: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  summaryCard: {
    marginBottom: spacing.lg,
  },
  summaryHeader: {
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  summaryTitle: {
    marginTop: spacing.xxs,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: spacing.xxs,
  },
  progressLabel: {
    marginBottom: spacing.xs + 2,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.itemGap,
  },
  featureCard: {
    width: '48%',
    minHeight: 164,
    justifyContent: 'space-between',
  },
  symbolBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureSymbol: {
    fontSize: 22,
  },
  miniTag: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  miniTagText: {
    fontSize: 11,
    fontWeight: '700',
  },
  featureBody: {
    marginTop: spacing.md,
  },
  featureTitle: {
    fontSize: 17,
    marginBottom: spacing.xxs,
  },
});
