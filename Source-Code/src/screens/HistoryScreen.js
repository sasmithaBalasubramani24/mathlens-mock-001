import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, Header, Icon, Loading } from '../components';
import { useAuth } from '../context/AuthContext';
import {
  getLearningHistory,
  toggleHistoryBookmark,
} from '../services/historyService';
import {
  colors,
  commonStyles,
  radius,
  spacing,
  typography,
} from '../theme/theme';

function formatSolvedDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString();
}

export default function HistoryScreen({ navigation }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setIsLoading(true);
      setError('');
      getLearningHistory(user?.id)
        .then((records) => {
          if (isActive) setHistory(records);
        })
        .catch(() => {
          if (isActive) {
            setError('Could not load your learning history. Please try again.');
          }
        })
        .finally(() => {
          if (isActive) setIsLoading(false);
        });

      return () => {
        isActive = false;
      };
    }, [user?.id])
  );

  const visibleHistory =
    filter === 'bookmarked'
      ? history.filter((record) => record.isBookmarked)
      : history;

  const handleBookmark = async (recordId) => {
    setUpdatingId(recordId);
    setError('');
    try {
      const records = await toggleHistoryBookmark(user?.id, recordId);
      setHistory(records);
    } catch {
      setError('Could not update this bookmark. Please try again.');
    } finally {
      setUpdatingId('');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Learning History"
          badge="Saved"
          onBackPress={() => navigation?.goBack?.()}
        />
        <Loading fullScreen message="Loading your saved solutions..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Learning History"
        subtitle="Review solved questions and saved explanations"
        badge={`${history.length} Saved`}
        onBackPress={() => navigation?.goBack?.()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          commonStyles.screenContent,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.filters}>
          {[
            { id: 'all', label: 'All problems' },
            { id: 'bookmarked', label: 'Bookmarked' },
          ].map((option) => (
            <TouchableOpacity
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === option.id }}
              onPress={() => setFilter(option.id)}
              style={[
                styles.filterButton,
                filter === option.id && styles.selectedFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === option.id && styles.selectedFilterText,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {error}
          </Text>
        ) : null}

        {visibleHistory.length ? (
          visibleHistory.map((record) => (
            <Card key={record.id} variant="elevated" style={styles.problemCard}>
              <View style={[commonStyles.rowBetween, styles.problemHeader]}>
                <View style={styles.topicBadge}>
                  <Text style={styles.topicText}>{record.topic}</Text>
                </View>
                <Button
                  title={record.isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  variant={record.isBookmarked ? 'accent' : 'outline'}
                  size="sm"
                  pill
                  leftIcon={
                    <Icon
                      name={
                        record.isBookmarked
                          ? 'bookmark'
                          : 'bookmark-outline'
                      }
                      size={16}
                      color={
                        record.isBookmarked
                          ? colors.textPrimary
                          : colors.primary
                      }
                    />
                  }
                  loading={updatingId === record.id}
                  disabled={Boolean(updatingId && updatingId !== record.id)}
                  onPress={() => handleBookmark(record.id)}
                />
              </View>

              <Text style={[typography.h3, styles.question]}>
                {record.question}
              </Text>
              <Text style={[typography.caption, styles.dateText]}>
                Solved {formatSolvedDate(record.solvedAt)} ·{' '}
                {record.difficulty}
              </Text>

              <View style={styles.answerBox}>
                <Text style={typography.label}>Final answer</Text>
                <Text style={[typography.h3, styles.finalAnswer]}>
                  {record.finalAnswer}
                </Text>
              </View>

              {record.solutions.map((step, index) => (
                <View
                  key={`${record.id}-step-${step.stepNumber || index + 1}`}
                  style={styles.solutionStep}
                >
                  <Text style={styles.stepTitle}>
                    {step.stepNumber || index + 1}. {step.title}
                  </Text>
                  {step.explanation ? (
                    <Text style={typography.bodySmall}>
                      {step.explanation}
                    </Text>
                  ) : null}
                  {step.expression ? (
                    <Text style={styles.expression}>{step.expression}</Text>
                  ) : null}
                </View>
              ))}
            </Card>
          ))
        ) : (
          <Card variant="default" style={styles.emptyCard}>
            <Text style={[typography.h3, styles.emptyTitle]}>
              {filter === 'bookmarked'
                ? 'No bookmarked problems yet'
                : 'No solved problems saved yet'}
            </Text>
            <Text style={[typography.bodySmall, styles.emptyMessage]}>
              {filter === 'bookmarked'
                ? 'Bookmark a solution to keep it easy to find here.'
                : 'Reveal a step-by-step answer and MathLens will save the question and its explanation here.'}
            </Text>
            {filter === 'all' ? (
              <Button
                title="Scan a problem"
                variant="primary"
                size="md"
                pill
                fullWidth
                leftIcon={<Icon name="camera-outline" color={colors.textInverse} />}
                onPress={() => navigation?.navigate?.('ScanProblem')}
              />
            ) : null}
          </Card>
        )}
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
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  selectedFilter: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontWeight: '700',
    fontSize: 13,
  },
  selectedFilterText: {
    color: colors.textInverse,
  },
  problemCard: {
    marginBottom: spacing.md,
  },
  problemHeader: {
    marginBottom: spacing.sm,
  },
  topicBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
  },
  topicText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  question: {
    marginBottom: spacing.xs,
  },
  dateText: {
    textTransform: 'capitalize',
  },
  answerBox: {
    backgroundColor: colors.successSoft,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  finalAnswer: {
    color: colors.success,
    marginTop: spacing.xs,
  },
  solutionStep: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: spacing.sm,
  },
  stepTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  expression: {
    color: colors.primaryDark,
    fontFamily: 'monospace',
    fontSize: 14,
    marginTop: spacing.xs,
  },
  emptyCard: {
    marginTop: spacing.md,
  },
  emptyTitle: {
    marginBottom: spacing.xs,
  },
  emptyMessage: {
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.error,
    marginBottom: spacing.md,
  },
});
