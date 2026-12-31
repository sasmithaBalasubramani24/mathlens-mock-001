export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
};

export const MATH_TOPICS = {
  ALGEBRA: 'algebra',
  GEOMETRY: 'geometry',
  CALCULUS: 'calculus',
  STATISTICS: 'statistics',
  ARITHMETIC: 'arithmetic',
};

/**
 * Creates a normalized step-by-step solution entry.
 * @param {{ stepNumber: number, title: string, explanation: string, expression?: string }} step
 */
export function createSolutionStep({
  stepNumber,
  title,
  explanation,
  expression = '',
}) {
  return {
    stepNumber,
    title,
    explanation,
    expression,
  };
}

/**
 * Creates a normalized MathLens problem data model.
 * @param {{
 *   id: string,
 *   image?: string | null,
 *   question: string,
 *   topic: string,
 *   difficulty?: 'easy' | 'medium' | 'hard',
 *   hints?: string[],
 *   solutions?: Array<{ stepNumber: number, title: string, explanation: string, expression?: string }>,
 *   finalAnswer?: string,
 * }} data
 */
export function createProblem({
  id,
  image = null,
  question,
  topic = MATH_TOPICS.ALGEBRA,
  difficulty = DIFFICULTY_LEVELS.EASY,
  hints = [],
  solutions = [],
  finalAnswer = '',
}) {
  return {
    id,
    image,
    question,
    topic: topic.toLowerCase(),
    difficulty: difficulty.toLowerCase(),
    hints,
    solutions: solutions.map((step, index) =>
      createSolutionStep({
        stepNumber: step.stepNumber ?? index + 1,
        title: step.title,
        explanation: step.explanation,
        expression: step.expression,
      })
    ),
    finalAnswer,
  };
}

/**
 * Filters a list of problems by topic, difficulty, or search query.
 */
export function filterProblems(
  problems,
  { topic = 'all', difficulty = 'all', query = '' } = {}
) {
  const normalizedQuery = query.trim().toLowerCase();

  return problems.filter((problem) => {
    const matchesTopic = topic === 'all' || problem.topic === topic;
    const matchesDifficulty =
      difficulty === 'all' || problem.difficulty === difficulty;
    const matchesQuery =
      !normalizedQuery ||
      problem.question.toLowerCase().includes(normalizedQuery) ||
      problem.topic.toLowerCase().includes(normalizedQuery);

    return matchesTopic && matchesDifficulty && matchesQuery;
  });
}
