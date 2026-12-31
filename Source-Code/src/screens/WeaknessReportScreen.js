import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Header, Icon } from '../components';
import { useProgress } from '../context/ProgressContext';
import { buildWeaknessReport } from '../services/weaknessReportService';
import {
  colors,
  commonStyles,
  radius,
  spacing,
  typography,
} from '../theme/theme';

function getAccuracyColor(accuracy) {
  if (accuracy >= 80) return colors.success;
  if (accuracy >= 60) return colors.accentDark;
  return colors.error;
}

export default function WeaknessReportScreen({ navigation }) {
  const { progress, storageError } = useProgress();
  const report = buildWeaknessReport(progress);
  const overallAccuracy = progress.attempted
    ? Math.round((progress.correct / progress.attempted) * 100)
    : 0;

  const openPractice = (topic = 'algebra', difficulty = 'easy') => {
    navigation?.navigate?.('PracticeMaths', { topic, difficulty });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Weakness Report"
        subtitle="See what is going well and what to practise next"
        badge="Your Progress"
        onBackPress={() => navigation?.goBack?.()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          commonStyles.screenContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="elevated" style={styles.summaryCard}>
          <Text style={typography.label}>Your practice results</Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>
                {progress.attempted}
              </Text>
              <Text style={typography.caption}>Attempted</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, { color: colors.success }]}>
                {overallAccuracy}%
              </Text>
              <Text style={typography.caption}>Overall accuracy</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, { color: colors.secondary }]}>
                {report.weakTopics.length}
              </Text>
              <Text style={typography.caption}>Focus topics</Text>
            </View>
          </View>
        </Card>

        {storageError ? (
          <Text accessibilityRole="alert" style={styles.storageError}>
            {storageError}
          </Text>
        ) : null}

        <Text style={[typography.h3, styles.sectionTitle]}>
          Topic-wise accuracy
        </Text>
        {report.topics.length ? (
          <Card variant="default" style={styles.chartCard}>
            {report.topics.map((topic) => (
              <View key={topic.topic} style={styles.topicChartRow}>
                <View style={[commonStyles.rowBetween, styles.chartLabels]}>
                  <Text style={styles.topicName}>{topic.topic}</Text>
                  <Text
                    style={[
                      styles.accuracyLabel,
                      { color: getAccuracyColor(topic.accuracy) },
                    ]}
                  >
                    {topic.accuracy}%
                  </Text>
                </View>
                <View
                  accessibilityRole="progressbar"
                  accessibilityValue={{
                    min: 0,
                    max: 100,
                    now: topic.accuracy,
                  }}
                  style={styles.chartTrack}
                >
                  <View
                    style={[
                      styles.chartBar,
                      {
                        width: `${topic.accuracy}%`,
                        backgroundColor: getAccuracyColor(topic.accuracy),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartDetail}>
                  {topic.correct} correct · {topic.incorrect} incorrect ·{' '}
                  {topic.attempted} attempted
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          <Card variant="default" style={styles.emptyCard}>
            <Text style={typography.h3}>No practice results yet</Text>
            <Text style={[typography.bodySmall, styles.emptyMessage]}>
              Complete practice questions to build your topic chart and get
              recommendations based on your answers.
            </Text>
            <Button
              title="Start practising"
              variant="primary"
              size="md"
              pill
              fullWidth
              leftIcon={
                <Icon name="school-outline" color={colors.textInverse} />
              }
              onPress={() => openPractice()}
            />
          </Card>
        )}

        {report.topics.length ? (
          <>
            <Text style={[typography.h3, styles.sectionTitle]}>
              Topics to focus on
            </Text>
            {report.weakTopics.length ? (
              report.weakTopics.map((topic) => (
                <Card
                  key={`weak-${topic.topic}`}
                  tint="amber"
                  style={styles.recommendationCard}
                >
                  <View style={[commonStyles.rowBetween, styles.cardHeader]}>
                    <Text style={[typography.h3, styles.topicName]}>
                      {topic.topic}
                    </Text>
                    <View style={styles.accuracyPill}>
                      <Text style={styles.accuracyPillText}>
                        {topic.accuracy}% accuracy
                      </Text>
                    </View>
                  </View>
                  <Text style={[typography.bodySmall, styles.suggestionText]}>
                    {topic.suggestion}
                  </Text>
                  <Button
                    title={`Practise ${topic.topic} · ${topic.recommendedDifficulty}`}
                    variant="primary"
                    size="md"
                    pill
                    fullWidth
                    leftIcon={
                      <Icon
                        name="school-outline"
                        color={colors.textInverse}
                      />
                    }
                    onPress={() =>
                      openPractice(topic.topic, topic.recommendedDifficulty)
                    }
                  />
                </Card>
              ))
            ) : (
              <Card variant="default" style={styles.strengthCard}>
                <Text style={[typography.h3, styles.strengthTitle]}>
                  No weak topics detected
                </Text>
                <Text style={[typography.bodySmall, styles.suggestionText]}>
                  Your practised topics are all at or above{' '}
                  {report.weakAccuracyThreshold}% accuracy. Keep building
                  confidence with a harder set in {report.suggestions[0]?.topic}.
                </Text>
                {report.suggestions[0] ? (
                  <Button
                    title={`Try ${report.suggestions[0].topic} · ${report.suggestions[0].recommendedDifficulty}`}
                    variant="primary"
                    size="md"
                    pill
                    fullWidth
                    onPress={() =>
                      openPractice(
                        report.suggestions[0].topic,
                        report.suggestions[0].recommendedDifficulty
                      )
                    }
                  />
                ) : null}
              </Card>
            )}
          </>
        ) : null}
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
  summaryStats: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  summaryStat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.xxs,
  },
  sectionTitle: {
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  chartCard: {
    marginBottom: spacing.lg,
  },
  topicChartRow: {
    marginBottom: spacing.md,
  },
  chartLabels: {
    marginBottom: spacing.xs,
  },
  topicName: {
    textTransform: 'capitalize',
  },
  accuracyLabel: {
    fontWeight: '800',
    fontSize: 14,
  },
  chartTrack: {
    height: 10,
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  chartBar: {
    height: '100%',
    borderRadius: radius.pill,
  },
  chartDetail: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  recommendationCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    marginBottom: spacing.sm,
  },
  accuracyPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  accuracyPillText: {
    color: colors.accentDark,
    fontSize: 12,
    fontWeight: '700',
  },
  suggestionText: {
    marginBottom: spacing.md,
  },
  strengthCard: {
    marginBottom: spacing.lg,
  },
  strengthTitle: {
    marginBottom: spacing.sm,
  },
  emptyCard: {
    marginBottom: spacing.lg,
  },
  emptyMessage: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  storageError: {
    color: colors.error,
    marginBottom: spacing.md,
  },
});
