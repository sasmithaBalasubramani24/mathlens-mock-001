import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, Header, Icon, TextInput } from '../components';
import { useProgress } from '../context/ProgressContext';
import { MATH_TOPICS, DIFFICULTY_LEVELS } from '../models/problem';
import {
  checkPracticeAnswer,
  getSimilarPracticeQuestions,
} from '../services/practiceService';
import {
  colors,
  commonStyles,
  radius,
  spacing,
  typography,
} from '../theme/theme';

const TOPICS = Object.values(MATH_TOPICS);
const DIFFICULTIES = Object.values(DIFFICULTY_LEVELS);

export default function PracticeScreen({ navigation, route }) {
  const { recordQuestionAttempt } = useProgress();
  const initialTopic = TOPICS.includes(route?.params?.topic)
    ? route.params.topic
    : MATH_TOPICS.ALGEBRA;
  const initialDifficulty = DIFFICULTIES.includes(route?.params?.difficulty)
    ? route.params.difficulty
    : DIFFICULTY_LEVELS.EASY;
  const [topic, setTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [questions, setQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState({});
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const startPractice = (nextTopic = topic, nextDifficulty = difficulty) => {
    try {
      setQuestions(getSimilarPracticeQuestions(nextTopic, nextDifficulty));
      setQuestionIndex(0);
      setAnswer('');
      setResults({});
      setError('');
    } catch (err) {
      setQuestions([]);
      setError(err.message || 'Could not load practice questions.');
    }
  };

  useEffect(() => {
    startPractice(initialTopic, initialDifficulty);
  }, [initialTopic, initialDifficulty]);

  const currentQuestion = questions[questionIndex];
  const currentResult = currentQuestion ? results[currentQuestion.id] : null;
  const correctCount = Object.values(results).filter(
    (result) => result.isCorrect
  ).length;
  const isComplete =
    questions.length > 0 && questionIndex >= questions.length;

  const handleSubmit = async () => {
    if (!currentQuestion || !answer.trim()) {
      setError('Enter an answer before submitting.');
      return;
    }
    setError('');
    setIsSaving(true);
    const isCorrect = checkPracticeAnswer(currentQuestion, answer);
    try {
      await recordQuestionAttempt(currentQuestion.topic, isCorrect);
      setResults((previous) => ({
        ...previous,
        [currentQuestion.id]: { isCorrect },
      }));
    } catch {
      setError('Could not save this result. Please try submitting again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNext = () => {
    setQuestionIndex((index) => index + 1);
    setAnswer('');
    setError('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Practice Maths"
        subtitle="Try three questions matched to your level"
        badge="Practice"
        onBackPress={() => navigation?.goBack?.()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          commonStyles.screenContent,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card variant="elevated" style={styles.selectionCard}>
          <Text style={typography.label}>Choose a topic</Text>
          <View style={styles.optionsRow}>
            {TOPICS.map((item) => (
              <TouchableOpacity
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: topic === item }}
                onPress={() => setTopic(item)}
                style={[
                  styles.option,
                  topic === item && styles.selectedOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    topic === item && styles.selectedOptionText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[typography.label, styles.difficultyLabel]}>
            Difficulty
          </Text>
          <View style={styles.optionsRow}>
            {DIFFICULTIES.map((item) => (
              <TouchableOpacity
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: difficulty === item }}
                onPress={() => setDifficulty(item)}
                style={[
                  styles.option,
                  styles.difficultyOption,
                  difficulty === item && styles.selectedOption,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    difficulty === item && styles.selectedOptionText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button
            title="Start 3-question practice"
            variant="primary"
            size="md"
            pill
            fullWidth
            leftIcon={
              <Icon name="school-outline" color={colors.textInverse} />
            }
            onPress={() => startPractice()}
            style={styles.startButton}
          />
        </Card>

        {error ? (
          <Text accessibilityRole="alert" style={styles.errorText}>
            {error}
          </Text>
        ) : null}

        {isComplete ? (
          <Card variant="elevated" style={styles.completionCard}>
            <Icon
              name="trophy-outline"
              size={42}
              color={colors.accentDark}
              style={styles.completionIcon}
            />
            <Text style={[typography.h2, styles.completionTitle]}>
              Practice complete!
            </Text>
            <Text style={[typography.body, styles.completionMessage]}>
              You got {correctCount} of {questions.length} correct.
            </Text>
            <Button
              title="Try another set"
              variant="primary"
              size="md"
              pill
              fullWidth
              leftIcon={
                <Icon name="refresh-outline" color={colors.textInverse} />
              }
              onPress={() => startPractice()}
            />
          </Card>
        ) : currentQuestion ? (
          <Card variant="default" style={styles.questionCard}>
            <View style={[commonStyles.rowBetween, styles.questionMeta]}>
              <Text style={typography.label}>
                Question {questionIndex + 1} of {questions.length}
              </Text>
              <Text style={styles.scoreText}>Score: {correctCount}</Text>
            </View>
            <Text style={[typography.h3, styles.questionText]}>
              {currentQuestion.question}
            </Text>
            <TextInput
              label="Your answer"
              value={answer}
              onChangeText={(value) => {
                setAnswer(value);
                if (error) setError('');
              }}
              placeholder="Type your answer"
              editable={!currentResult}
              accessibilityLabel="Your answer"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            {currentResult ? (
              <View
                accessibilityRole="alert"
                style={[
                  styles.feedbackBox,
                  currentResult.isCorrect
                    ? styles.correctFeedback
                    : styles.incorrectFeedback,
                ]}
              >
                <Text
                  style={[
                    typography.h3,
                    currentResult.isCorrect
                      ? styles.correctText
                      : styles.incorrectText,
                  ]}
                >
                  {currentResult.isCorrect ? 'Correct!' : 'Not quite yet'}
                </Text>
                {!currentResult.isCorrect ? (
                  <Text style={[typography.bodySmall, styles.answerText]}>
                    Correct answer: {currentQuestion.answer}
                  </Text>
                ) : null}
                <Text style={[typography.bodySmall, styles.explanationText]}>
                  {currentQuestion.explanation}
                </Text>
              </View>
            ) : (
              <Button
                title="Submit answer"
                variant="primary"
                size="md"
                pill
                fullWidth
                disabled={!answer.trim()}
                loading={isSaving}
                leftIcon={
                  <Icon
                    name="checkmark-circle-outline"
                    color={colors.textInverse}
                  />
                }
                onPress={handleSubmit}
              />
            )}

            {currentResult ? (
              <Button
                title={
                  questionIndex === questions.length - 1
                    ? 'See my results'
                    : 'Next question'
                }
                variant="accent"
                size="md"
                pill
                fullWidth
                leftIcon={
                  <Icon name="arrow-forward-outline" color={colors.textPrimary} />
                }
                onPress={handleNext}
                style={styles.nextButton}
              />
            ) : null}
          </Card>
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
  selectionCard: {
    marginBottom: spacing.lg,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
  },
  difficultyOption: {
    minWidth: 76,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  selectedOptionText: {
    color: colors.textInverse,
  },
  difficultyLabel: {
    marginTop: spacing.md,
  },
  startButton: {
    marginTop: spacing.lg,
  },
  questionCard: {
    marginBottom: spacing.lg,
  },
  questionMeta: {
    marginBottom: spacing.md,
  },
  scoreText: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
  questionText: {
    marginBottom: spacing.lg,
  },
  feedbackBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  correctFeedback: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  incorrectFeedback: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.error,
  },
  correctText: {
    color: colors.success,
  },
  incorrectText: {
    color: colors.error,
  },
  answerText: {
    marginTop: spacing.xs,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  explanationText: {
    marginTop: spacing.xs,
  },
  nextButton: {
    marginTop: spacing.sm,
  },
  completionCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  completionIcon: {
    marginBottom: spacing.sm,
  },
  completionTitle: {
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  completionMessage: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  errorText: {
    color: colors.error,
    marginBottom: spacing.md,
  },
});
