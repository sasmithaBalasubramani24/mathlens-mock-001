import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import { MATH_TOPICS } from '../models/problem';

const TOPIC_DEFAULT_HINTS = {
  [MATH_TOPICS.ALGEBRA]: [
    'Identify the unknown variable you need to solve for.',
    'Keep the equation balanced by performing the same operation on both sides.',
    'Isolate the variable term first, then divide or factor to find its value.',
  ],
  [MATH_TOPICS.GEOMETRY]: [
    'Write down the geometric formula that connects the given measurements.',
    'Substitute the known side lengths, angles, or dimensions into the formula.',
    'Simplify carefully and include the correct units.',
  ],
  [MATH_TOPICS.CALCULUS]: [
    'Identify whether you need the power rule, product rule, or basic antiderivative.',
    'Apply the rule term by term—remember constants differentiate to zero.',
    'Combine and simplify the resulting expression.',
  ],
  [MATH_TOPICS.STATISTICS]: [
    'Organize or sort the data values first if needed.',
    'Count how many values are in the data set before applying the formula.',
    'Double-check your arithmetic on the final division or middle value.',
  ],
  [MATH_TOPICS.ARITHMETIC]: [
    'Break the problem into smaller numbers or percentages.',
    'Follow the order of operations: brackets, exponents, multiply/divide, add/subtract.',
    'Estimate the result to check if your final number makes sense.',
  ],
};

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns an ordered list of progressive hints for a problem or question string.
 * @param {string | { question?: string, topic?: string, hints?: string[] }} problemOrQuestion
 * @returns {string[]}
 */
export function getHintsForProblem(problemOrQuestion) {
  const suppliedHints =
    problemOrQuestion &&
    typeof problemOrQuestion === 'object' &&
    Array.isArray(problemOrQuestion.hints)
      ? problemOrQuestion.hints.filter(
        (hint) => typeof hint === 'string' && hint.trim()
        )
      : [];
  if (suppliedHints.length > 0) {
    return suppliedHints;
  }

  const question =
    typeof problemOrQuestion === 'string'
      ? problemOrQuestion
      : problemOrQuestion?.question || '';
  const normalized = normalizeText(question);

  if (normalized) {
    const matched = SAMPLE_PROBLEMS.find((sample) => {
      const sampleQ = normalizeText(sample.question);
      return (
        sampleQ === normalized ||
        sampleQ.includes(normalized) ||
        normalized.includes(sampleQ)
      );
    });
    if (matched?.hints?.length) {
      return matched.hints;
    }
  }

  const topic =
    (typeof problemOrQuestion === 'object' && problemOrQuestion?.topic) ||
    MATH_TOPICS.ALGEBRA;
  const normalizedTopic =
    typeof topic === 'string' ? topic.toLowerCase() : MATH_TOPICS.ALGEBRA;

  return (
    TOPIC_DEFAULT_HINTS[normalizedTopic] ||
    TOPIC_DEFAULT_HINTS[MATH_TOPICS.ALGEBRA]
  );
}

/**
 * Reveals the next clue one at a time.
 * @param {string[]} hints
 * @param {number} currentCount
 */
export function revealNextHint(hints = [], currentCount = 0) {
  const safeHints = Array.isArray(hints) ? hints : [];
  const totalHints = safeHints.length;
  const safeCount =
    Number.isFinite(currentCount) ? Math.max(0, Math.floor(currentCount)) : 0;
  const nextCount = Math.min(safeCount + 1, totalHints);
  return {
    revealedHints: safeHints.slice(0, nextCount),
    nextCount,
    totalHints,
    hasMore: nextCount < totalHints,
    remainingCount: Math.max(totalHints - nextCount, 0),
  };
}

/**
 * Returns the currently revealed slice of hints.
 * @param {string[]} hints
 * @param {number} revealedCount
 */
export function getRevealedHints(hints = [], revealedCount = 0) {
  if (!Array.isArray(hints) || !Number.isFinite(revealedCount)) return [];
  const safeCount = Math.max(0, Math.floor(revealedCount));
  if (safeCount === 0) return [];
  return hints.slice(0, Math.min(safeCount, hints.length));
}

export default {
  getHintsForProblem,
  revealNextHint,
  getRevealedHints,
};
