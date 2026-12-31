import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header, Card, Button, Icon, Loading } from '../components';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { solveMathProblem } from '../services/solverService';
import { saveSolvedProblem } from '../services/historyService';
import {
  getHintsForProblem,
  revealNextHint,
  getRevealedHints,
} from '../services/hintservices';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';

const DIFFICULTY_TINTS = {
  easy: { bg: colors.successSoft, text: colors.success },
  medium: { bg: colors.accentSoft, text: colors.accentDark },
  hard: { bg: colors.secondarySoft, text: colors.secondaryDark },
};

/**
 * SolutionScreen: Displays numbered solving steps, simple explanations,
 * highlighted formulas/expressions, and a highlighted final answer card.
 */
export default function SolutionScreen({
  navigation,
  route,
  problem: propProblem,
}) {
  const { user } = useAuth();
  const { recordHintUsed, recordAnswerRevealed } = useProgress();
  const incomingProblem = propProblem || route?.params?.problem || null;
  const incomingQuestion =
    route?.params?.question || incomingProblem?.question || '';

  const hasPrecomputedSolution =
    Array.isArray(incomingProblem?.solutions) &&
    incomingProblem.solutions.length > 0 &&
    Boolean(incomingProblem?.finalAnswer);

  const [solutionData, setSolutionData] = useState(
    hasPrecomputedSolution ? incomingProblem : null
  );
  const [loading, setLoading] = useState(!hasPrecomputedSolution);
  const [error, setError] = useState('');
  const [revealedHintCount, setRevealedHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [progressError, setProgressError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [historySaved, setHistorySaved] = useState(false);
  const [isSavingHistory, setIsSavingHistory] = useState(false);
  const answerTrackedRef = useRef(false);

  const loadSolution = useCallback(async () => {
    if (!incomingQuestion) {
      setError('No math question was provided to solve.');
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const result = await solveMathProblem(
        incomingProblem || incomingQuestion
      );
      setSolutionData(result);
    } catch (err) {
      setError(
        err?.message || 'Unable to solve this problem right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [incomingProblem, incomingQuestion]);

  useEffect(() => {
    setRevealedHintCount(0);
    setShowSolution(false);
    setProgressError('');
    setHistoryError('');
    setHistorySaved(false);
    answerTrackedRef.current = false;
  }, [incomingQuestion]);

  useEffect(() => {
    if (!hasPrecomputedSolution) {
      loadSolution();
    }
  }, [hasPrecomputedSolution, loadSolution]);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Step-by-Step Solution"
          badge="Solving"
          onBackPress={handleBack}
        />
        <Loading fullScreen message="Working through each step..." />
      </SafeAreaView>
    );
  }

  if (error || !solutionData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Step-by-Step Solution"
          badge="Error"
          onBackPress={handleBack}
        />
        <View style={styles.errorContainer}>
          <Card variant="elevated" style={styles.errorCard}>
            <Icon
              name="alert-circle-outline"
              size={42}
              color={colors.error}
              style={styles.errorIcon}
            />
            <Text style={[typography.h3, styles.errorTitle]}>
              Could Not Solve Problem
            </Text>
            <Text style={[typography.bodySmall, styles.errorMessage]}>
              {error || 'Something went wrong.'}
            </Text>
            <Button
              title="Try Again"
              variant="primary"
              size="md"
              pill
              fullWidth
              leftIcon={
                <Icon name="refresh-outline" color={colors.textInverse} />
              }
              onPress={loadSolution}
              style={styles.retryButton}
            />
            <Button
              title="Go Back"
              variant="outline"
              size="md"
              pill
              fullWidth
              onPress={handleBack}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const topicColor =
    colors.categories[solutionData.topic] || colors.primary;
  const difficultyStyle =
    DIFFICULTY_TINTS[solutionData.difficulty] || DIFFICULTY_TINTS.medium;
  const hints = getHintsForProblem(solutionData);
  const revealedHints = getRevealedHints(hints, revealedHintCount);
  const hasMoreHints = revealedHintCount < hints.length;

  const handleRevealHint = () => {
    const next = revealNextHint(hints, revealedHintCount);
    setRevealedHintCount(next.nextCount);
    recordHintUsed().catch(() => {
      setProgressError('Could not save hint progress. Please try again.');
    });
  };

  const saveSolutionToHistory = async () => {
    if (!user?.id) {
      setHistoryError('Sign in to save this solution to your history.');
      return;
    }
    setIsSavingHistory(true);
    setHistoryError('');
    try {
      await saveSolvedProblem(user.id, solutionData);
      setHistorySaved(true);
    } catch {
      setHistoryError('Could not save this solution. Please try again.');
    } finally {
      setIsSavingHistory(false);
    }
  };

  const handleRevealAnswer = () => {
    setShowSolution(true);
    if (!answerTrackedRef.current) {
      answerTrackedRef.current = true;
      recordAnswerRevealed().catch(() => {
        setProgressError('Could not save answer reveal progress. Please try again.');
      });
    }
    saveSolutionToHistory();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Step-by-Step Solution"
        subtitle="Follow each step to master the method"
        badge="Solved"
        variant="primary"
        onBackPress={handleBack}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          commonStyles.screenContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Card */}
        <Card variant="elevated" style={styles.questionCard}>
          <View style={[commonStyles.rowBetween, styles.metaRow]}>
            <View
              style={[
                commonStyles.badge,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  { color: topicColor, textTransform: 'capitalize' },
                ]}
              >
                {solutionData.topic}
              </Text>
            </View>

            <View
              style={[
                commonStyles.badge,
                { backgroundColor: difficultyStyle.bg },
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  { color: difficultyStyle.text, textTransform: 'capitalize' },
                ]}
              >
                {solutionData.difficulty}
              </Text>
            </View>
          </View>

          <Text style={typography.label}>Question</Text>
          <Text style={[typography.h3, styles.questionText]}>
            {solutionData.question}
          </Text>
        </Card>

        {progressError ? (
          <Text accessibilityRole="alert" style={styles.progressError}>
            {progressError}
          </Text>
        ) : null}

        {/* Progressive Hints Card */}
        {hints.length > 0 ? (
          <Card tint="amber" style={styles.hintsCard}>
            <View style={[commonStyles.rowBetween, styles.hintsHeader]}>
              <Text style={typography.h3}>Need a Clue?</Text>
              <View style={styles.hintCountPill}>
                <Text style={styles.hintCountText}>
                  {revealedHintCount}/{hints.length} Hints
                </Text>
              </View>
            </View>

            {revealedHints.length === 0 ? (
              <Text style={[typography.bodySmall, styles.hintEmptyText]}>
                Reveal clues one at a time to try solving it yourself before
                viewing the full answer.
              </Text>
            ) : (
              <View style={styles.hintsList}>
                {revealedHints.map((hint, index) => (
                  <View key={`hint-${index + 1}`} style={styles.hintItem}>
                    <Text style={styles.hintLabel}>Clue {index + 1}</Text>
                    <Text style={[typography.bodySmall, styles.hintText]}>
                      {hint}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.hintActions}>
              {hasMoreHints ? (
                <Button
                  title={
                    revealedHintCount === 0
                      ? 'Reveal First Hint'
                      : 'Reveal Next Hint'
                  }
                  variant="accent"
                  size="md"
                  pill
                  fullWidth
                  leftIcon={
                    <Icon
                      name="bulb-outline"
                      color={colors.textPrimary}
                    />
                  }
                  onPress={handleRevealHint}
                />
              ) : (
                <Text style={styles.allHintsText}>All clues revealed.</Text>
              )}

              {!showSolution ? (
                <Button
                  title="Show Step-by-Step Answer"
                  variant={hasMoreHints ? 'outline' : 'primary'}
                  size="md"
                  pill
                  fullWidth
                  leftIcon={<Icon name="eye-outline" color={colors.primary} />}
                  onPress={handleRevealAnswer}
                />
              ) : null}
            </View>
          </Card>
        ) : null}

        {!showSolution && hints.length === 0 ? (
          <Card variant="default" style={styles.hintsCard}>
            <Text style={[typography.bodySmall, styles.hintEmptyText]}>
              Ready when you are.
            </Text>
            <Button
              title="Show Step-by-Step Answer"
              variant="primary"
              size="md"
              pill
              fullWidth
              leftIcon={
                <Icon name="eye-outline" color={colors.textInverse} />
              }
              onPress={handleRevealAnswer}
            />
          </Card>
        ) : null}

        {showSolution ? (
          <>
            <Card variant="default" style={styles.historyStatusCard}>
              <Text style={[typography.bodySmall, styles.historyStatusText]}>
                {isSavingHistory
                  ? 'Saving this solution to your learning history...'
                  : historySaved
                    ? 'This solution is saved in your learning history.'
                    : 'This solution has not been saved yet.'}
              </Text>
              {historyError ? (
                <>
                  <Text accessibilityRole="alert" style={styles.historyError}>
                    {historyError}
                  </Text>
                  <Button
                    title="Try saving again"
                    variant="outline"
                    size="sm"
                    pill
                    loading={isSavingHistory}
                    disabled={isSavingHistory}
                    onPress={saveSolutionToHistory}
                  />
                </>
              ) : null}
            </Card>

            {/* Numbered Solving Steps */}
            <Text style={[typography.h3, styles.sectionTitle]}>
              Solving Steps
            </Text>

            {solutionData.solutions.map((step, index) => (
              <Card
                key={`step-${step.stepNumber || index + 1}`}
                variant="default"
                style={styles.stepCard}
              >
                <View style={styles.stepHeader}>
                  <View style={styles.stepNumberBadge}>
                    <Text style={styles.stepNumberText}>
                      {step.stepNumber || index + 1}
                    </Text>
                  </View>
                  <Text style={[typography.h3, styles.stepTitle]}>
                    {step.title}
                  </Text>
                </View>

                <Text style={[typography.bodySmall, styles.stepExplanation]}>
                  {step.explanation}
                </Text>

                {step.expression ? (
                  <View style={styles.formulaBox}>
                    <Text style={typography.label}>Formula / Work</Text>
                    <Text style={[typography.math, styles.formulaText]}>
                      {step.expression}
                    </Text>
                  </View>
                ) : null}
              </Card>
            ))}

            {/* Highlighted Final Answer */}
            <Card variant="default" style={styles.finalAnswerCard}>
              <View style={[commonStyles.rowBetween, styles.finalHeader]}>
                <Text style={[typography.label, styles.finalLabel]}>
                  Final Answer
                </Text>
                <View style={styles.solvedPill}>
                  <Text style={styles.solvedPillText}>✓ Verified</Text>
                </View>
              </View>
              <Text style={[typography.h2, styles.finalAnswerText]}>
                {solutionData.finalAnswer}
              </Text>
            </Card>
          </>
        ) : null}

        <Button
          title="Practice Similar Questions"
          variant="accent"
          size="md"
          pill
          fullWidth
          leftIcon={
            <Icon name="school-outline" color={colors.textPrimary} />
          }
          onPress={() =>
            navigation?.navigate?.('PracticeMaths', {
              topic: solutionData.topic,
              difficulty: solutionData.difficulty,
              question: solutionData.question,
            })
          }
          style={styles.practiceButton}
        />

        {/* Bottom Actions */}
        <View style={styles.actionsRow}>
          <Button
            title="Scan Another"
            variant="outline"
            size="lg"
            pill
            leftIcon={<Icon name="camera-outline" color={colors.primary} />}
            onPress={() => navigation?.navigate?.('ScanProblem')}
            style={styles.actionHalf}
          />
          <Button
            title="Dashboard"
            variant="primary"
            size="lg"
            pill
            leftIcon={<Icon name="home-outline" color={colors.textInverse} />}
            onPress={() => navigation?.navigate?.('Dashboard')}
            style={styles.actionHalf}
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
    padding: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  questionCard: {
    marginBottom: spacing.lg,
  },
  hintsCard: {
    marginBottom: spacing.lg,
  },
  hintsHeader: {
    marginBottom: spacing.sm,
  },
  hintCountPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  hintCountText: {
    color: colors.accentDark,
    fontSize: 12,
    fontWeight: '700',
  },
  hintEmptyText: {
    marginBottom: spacing.md,
  },
  hintsList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  hintItem: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  hintLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accentDark,
    textTransform: 'uppercase',
    marginBottom: spacing.xxs,
  },
  hintText: {
    color: colors.textPrimary,
  },
  hintActions: {
    gap: spacing.sm,
  },
  progressError: {
    color: colors.error,
    marginBottom: spacing.md,
  },
  historyStatusCard: {
    marginBottom: spacing.md,
    backgroundColor: colors.primarySoft,
  },
  historyStatusText: {
    color: colors.primaryDark,
  },
  historyError: {
    color: colors.error,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  metaRow: {
    marginBottom: spacing.sm,
  },
  questionText: {
    marginTop: spacing.xs,
    lineHeight: 28,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  stepCard: {
    marginBottom: spacing.md,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  stepNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  stepNumberText: {
    color: colors.textInverse,
    fontSize: 15,
    fontWeight: '800',
  },
  stepTitle: {
    flex: 1,
    fontSize: 17,
  },
  stepExplanation: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  formulaBox: {
    marginTop: spacing.sm + 2,
    backgroundColor: colors.primarySoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  formulaText: {
    marginTop: spacing.xxs,
    color: colors.primaryDark,
  },
  finalAnswerCard: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    backgroundColor: colors.successSoft,
    borderWidth: 2,
    borderColor: colors.success,
  },
  finalHeader: {
    marginBottom: spacing.xs,
  },
  finalLabel: {
    color: colors.success,
  },
  solvedPill: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  solvedPillText: {
    color: colors.textInverse,
    fontSize: 11,
    fontWeight: '700',
  },
  finalAnswerText: {
    color: colors.textPrimary,
    marginTop: spacing.xxs,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.itemGap,
  },
  practiceButton: {
    marginBottom: spacing.md,
  },
  actionHalf: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.screenPadding,
  },
  errorCard: {
    width: '100%',
    maxWidth: 560,
    alignItems: 'center',
  },
  errorIcon: {
    marginBottom: spacing.sm,
  },
  errorTitle: {
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  errorMessage: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    marginBottom: spacing.sm,
  },
});
