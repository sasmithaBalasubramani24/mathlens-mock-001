import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import {
  createProblem,
  createSolutionStep,
  DIFFICULTY_LEVELS,
  MATH_TOPICS,
} from '../models/problem';

const DEFAULT_AI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_AI_MODEL = 'gpt-4o-mini';
const DEFAULT_TIMEOUT_MS = 20000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeQuestion(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function inferTopic(question) {
  const q = normalizeQuestion(question);
  if (/d\/dx|∫|derivative|integral|lim/.test(q)) return MATH_TOPICS.CALCULUS;
  if (/triangle|angle|circle|area|perimeter|radius|cm|m²/.test(q)) {
    return MATH_TOPICS.GEOMETRY;
  }
  if (/mean|median|mode|probability|variance|data set/.test(q)) {
    return MATH_TOPICS.STATISTICS;
  }
  if (/[a-z]\s*[=+\-^]|[a-z]\^?2/.test(q)) return MATH_TOPICS.ALGEBRA;
  return MATH_TOPICS.ARITHMETIC;
}

function inferDifficulty(question) {
  const q = normalizeQuestion(question);
  if (/d\/dx|∫|²|\^2|quadratic|discount|percent/.test(q)) {
    return DIFFICULTY_LEVELS.MEDIUM;
  }
  if (q.length > 65 || (/=/.test(q) && /\//.test(q))) {
    return DIFFICULTY_LEVELS.HARD;
  }
  return DIFFICULTY_LEVELS.EASY;
}

function findMatchingSample(question) {
  const target = normalizeQuestion(question);
  return SAMPLE_PROBLEMS.find((sample) => {
    const sampleQ = normalizeQuestion(sample.question);
    return (
      sampleQ === target ||
      sampleQ.includes(target) ||
      target.includes(sampleQ)
    );
  });
}

function buildMockSolution(question, preferredTopic, preferredDifficulty) {
  const matched = findMatchingSample(question);
  if (matched) {
    return {
      question: question.trim(),
      topic: preferredTopic || matched.topic,
      difficulty: preferredDifficulty || matched.difficulty,
      hints: matched.hints,
      solutions: matched.solutions,
      finalAnswer: matched.finalAnswer,
      source: 'mock',
    };
  }

  const topic = preferredTopic || inferTopic(question);
  const difficulty = preferredDifficulty || inferDifficulty(question);

  const steps = [
    createSolutionStep({
      stepNumber: 1,
      title: 'Understand the given problem',
      explanation:
        'Identify the known values, mathematical operations, and what needs to be solved.',
      expression: question.trim(),
    }),
    createSolutionStep({
      stepNumber: 2,
      title: 'Apply the relevant math rule',
      explanation:
        'Group like terms or follow the order of operations (brackets, exponents, multiplication/division, addition/subtraction).',
      expression: 'Simplify step by step',
    }),
    createSolutionStep({
      stepNumber: 3,
      title: 'Check the final result',
      explanation:
        'Verify that the simplified result satisfies the original question.',
      expression: 'Final answer verified',
    }),
  ];

  return {
    question: question.trim(),
    topic,
    difficulty,
    hints: [
      'Break the question down into smaller parts.',
      'Check signs (+ / -) carefully at each step.',
    ],
    solutions: steps,
    finalAnswer: 'See step-by-step breakdown above',
    source: 'mock',
  };
}

function toSafeSolverError(err) {
  if (err?.name === 'AbortError') {
    return new Error(
      'Solving took too long. Please check your connection and try again.'
    );
  }
  const code = err?.message || '';
  if (code === 'AI_PROVIDER_UNAVAILABLE') {
    return new Error(
      'The math solver service is temporarily unavailable. Please try again shortly.'
    );
  }
  if (code === 'INVALID_AI_RESPONSE') {
    return new Error(
      'Could not generate a clear step-by-step solution. Please recheck the question text.'
    );
  }
  return new Error('Unable to solve this problem right now. Please try again.');
}

/**
 * Calls an OpenAI-compatible AI endpoint to generate structured step-by-step math solutions.
 * Never exposes API keys, internal endpoints, or raw provider errors.
 */
async function callAiSolver(
  question,
  { apiKey, apiUrl, model, timeoutMs }
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are a patient, student-friendly math tutor. Return valid JSON with keys: topic (algebra|geometry|calculus|statistics|arithmetic), difficulty (easy|medium|hard), hints (string[]), solutions (array of { stepNumber, title, explanation, expression }), and finalAnswer (string).',
          },
          {
            role: 'user',
            content: `Solve this math problem step by step: ${question}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('AI_PROVIDER_UNAVAILABLE');
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('INVALID_AI_RESPONSE');
    }

    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.solutions) || !parsed.finalAnswer) {
      throw new Error('INVALID_AI_RESPONSE');
    }

    const normalized = createProblem({
      id: `ai-${Date.now()}`,
      question,
      topic: parsed.topic || inferTopic(question),
      difficulty: parsed.difficulty || inferDifficulty(question),
      hints: Array.isArray(parsed.hints) ? parsed.hints : [],
      solutions: parsed.solutions,
      finalAnswer: String(parsed.finalAnswer),
    });

    return {
      question: normalized.question,
      topic: normalized.topic,
      difficulty: normalized.difficulty,
      hints: normalized.hints,
      solutions: normalized.solutions,
      finalAnswer: normalized.finalAnswer,
      source: 'ai',
    };
  } catch (err) {
    throw toSafeSolverError(err);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Processes a math question (or problem object) and returns topic, difficulty,
 * hints, step-by-step solutions, and final answer.
 *
 * Uses the AI solver when credentials are configured, and falls back to mock
 * step-by-step data when `allowMockFallback` is true.
 *
 * @param {string | { question: string, topic?: string, difficulty?: string }} questionOrProblem
 * @param {{
 *   apiKey?: string,
 *   apiUrl?: string,
 *   model?: string,
 *   timeoutMs?: number,
 *   allowMockFallback?: boolean,
 *   delayMs?: number,
 *   simulateError?: boolean,
 * }} [options]
 */
export async function solveMathProblem(questionOrProblem, options = {}) {
  const isObject =
    questionOrProblem && typeof questionOrProblem === 'object';
  const question = isObject
    ? questionOrProblem.question
    : String(questionOrProblem || '');
  const preferredTopic = isObject ? questionOrProblem.topic : undefined;
  const preferredDifficulty = isObject
    ? questionOrProblem.difficulty
    : undefined;

  if (!question || !question.trim()) {
    throw new Error('Please enter a math question to solve.');
  }

  const {
    apiKey = process.env.EXPO_PUBLIC_SOLVER_API_KEY,
    apiUrl = process.env.EXPO_PUBLIC_SOLVER_API_URL || DEFAULT_AI_API_URL,
    model = process.env.EXPO_PUBLIC_SOLVER_MODEL || DEFAULT_AI_MODEL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    allowMockFallback = true,
    delayMs = 700,
    simulateError = false,
  } = options;

  if (simulateError) {
    throw new Error(
      'Unable to solve this problem right now. Please try again.'
    );
  }

  if (apiKey) {
    return callAiSolver(question.trim(), {
      apiKey,
      apiUrl,
      model,
      timeoutMs,
    });
  }

  if (!allowMockFallback) {
    throw new Error(
      'Math solver is not configured. Please add AI solver credentials to continue.'
    );
  }

  if (delayMs > 0) {
    await sleep(delayMs);
  }

  return buildMockSolution(question, preferredTopic, preferredDifficulty);
}

export default {
  solveMathProblem,
};
