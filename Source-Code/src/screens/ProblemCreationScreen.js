import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header, Card, TextInput, Button, Icon } from '../components';
import { createProblem, MATH_TOPICS } from '../models/problem';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';

const QUICK_SYMBOLS = ['+', '-', '×', '÷', '=', '/', '(', ')', 'x', '²', '√'];
const TOPIC_OPTIONS = Object.values(MATH_TOPICS);

/**
 * ProblemCreationScreen: Displays the recognised math text in an editable field
 * alongside the captured image so students can fix OCR mistakes before solving.
 */
export default function ProblemCreationScreen({
  navigation,
  route,
  onSolve,
}) {
  const ocrResult = route?.params?.ocrResult || null;
  const initialProblem = route?.params?.problem || ocrResult?.problem || null;
  const imageUri =
    route?.params?.imageUri || ocrResult?.imageUri || initialProblem?.image || null;
  const initialText =
    route?.params?.recognisedText ||
    ocrResult?.text ||
    initialProblem?.question ||
    '';

  const [questionText, setQuestionText] = useState(initialText);
  const [selectedTopic, setSelectedTopic] = useState(
    initialProblem?.topic || ocrResult?.topic || MATH_TOPICS.ALGEBRA
  );
  const [error, setError] = useState('');

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleInsertSymbol = (symbol) => {
    setError('');
    setQuestionText((prev) => {
      const needsSpace =
        prev.length > 0 &&
        !prev.endsWith(' ') &&
        symbol !== '²' &&
        symbol !== ')';
      return `${prev}${needsSpace ? ' ' : ''}${symbol}`;
    });
  };

  const handleSolve = () => {
    const trimmed = questionText.trim();
    if (!trimmed) {
      setError('Please enter or correct the math question before solving.');
      return;
    }

    const updatedProblem = createProblem({
      ...(initialProblem || {}),
      id: initialProblem?.id || `prob-${Date.now()}`,
      image: imageUri,
      question: trimmed,
      topic: selectedTopic,
      difficulty: initialProblem?.difficulty || ocrResult?.difficulty || 'medium',
      hints: initialProblem?.hints || [],
      solutions: initialProblem?.solutions || [],
      finalAnswer: initialProblem?.finalAnswer || '',
    });

    if (onSolve) {
      onSolve(updatedProblem);
    } else if (navigation?.navigate) {
      navigation.navigate('Solution', {
        problem: updatedProblem,
      });
    }
  };

  const confidencePercent =
    typeof ocrResult?.confidence === 'number'
      ? `${Math.round(ocrResult.confidence * 100)}% match`
      : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Verify Question"
        subtitle="Check and edit the recognised text before solving"
        badge="Step 2"
        onBackPress={handleBack}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            commonStyles.screenContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {imageUri ? (
            <Card variant="default" style={styles.imageCard}>
              <View style={[commonStyles.rowBetween, styles.imageHeader]}>
                <Text style={typography.label}>Captured Photo</Text>
                {confidencePercent ? (
                  <View style={commonStyles.badge}>
                    <Text style={commonStyles.badgeText}>
                      {confidencePercent}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Image
                source={{ uri: imageUri }}
                style={styles.thumbnail}
                resizeMode="contain"
              />
            </Card>
          ) : null}

          <Card variant="elevated" style={styles.editorCard}>
            <TextInput
              label="Recognised Math Problem"
              placeholder="e.g. Solve for x: 2x + 5 = 15"
              value={questionText}
              onChangeText={(value) => {
                setQuestionText(value);
                if (error) setError('');
              }}
              error={error}
              helperText="Tap any symbol below or type to fix OCR mistakes."
              multiline
              inputStyle={styles.mathInput}
            />

            <Text style={[typography.label, styles.symbolsLabel]}>
              Quick Math Symbols
            </Text>
            <View style={styles.symbolsRow}>
              {QUICK_SYMBOLS.map((symbol) => (
                <TouchableOpacity
                  key={symbol}
                  onPress={() => handleInsertSymbol(symbol)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Insert ${symbol}`}
                  style={styles.symbolChip}
                >
                  <Text style={styles.symbolChipText}>{symbol}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[typography.label, styles.topicLabel]}>Topic</Text>
            <View style={styles.topicsRow}>
              {TOPIC_OPTIONS.map((topic) => {
                const isSelected = selectedTopic === topic;
                return (
                  <TouchableOpacity
                    key={topic}
                    onPress={() => setSelectedTopic(topic)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${topic} topic`}
                    style={[
                      styles.topicChip,
                      isSelected && styles.topicChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.topicChipText,
                        isSelected && styles.topicChipTextSelected,
                      ]}
                    >
                      {topic}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>

          <View style={styles.actionsRow}>
            <Button
              title="Back"
              variant="outline"
              size="lg"
              pill
              leftIcon={<Icon name="chevron-back" color={colors.primary} />}
              onPress={handleBack}
              style={styles.backButton}
            />
            <Button
              title="Solve Step-by-Step"
              variant="primary"
              size="lg"
              pill
              leftIcon={
                <Icon name="sparkles-outline" color={colors.textInverse} />
              }
              onPress={handleSolve}
              style={styles.solveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  imageCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  imageHeader: {
    marginBottom: spacing.sm,
  },
  thumbnail: {
    width: '100%',
    height: 150,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  editorCard: {
    marginBottom: spacing.lg,
  },
  mathInput: {
    fontSize: 17,
    fontWeight: '600',
  },
  symbolsLabel: {
    marginBottom: spacing.xs + 2,
  },
  symbolsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  symbolChip: {
    minWidth: 38,
    height: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D6D9FF',
  },
  symbolChipText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  topicLabel: {
    marginBottom: spacing.xs + 2,
  },
  topicsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  topicChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  topicChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  topicChipTextSelected: {
    color: colors.textInverse,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.itemGap,
  },
  backButton: {
    flex: 1,
  },
  solveButton: {
    flex: 2,
  },
});
