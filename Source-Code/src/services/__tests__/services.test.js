import { extractMathText, parseMathFeatures } from '../ocrservice';
import {
  getHintsForProblem,
  getRevealedHints,
  revealNextHint,
} from '../hintservices';
import {
  checkPracticeAnswer,
  getSimilarPracticeQuestions,
} from '../practiceService';
import { buildWeaknessReport } from '../weaknessReportService';
import { solveMathProblem } from '../solverService';
import { SAMPLE_PROBLEMS } from '../../data/sampleProblems';

describe('OCR service', () => {
  it('uses LaTeX when OCR text is blank', () => {
    const parsed = parseMathFeatures('  \n', '\\frac{1}{2} + x');

    expect(parsed.normalizedText).toBe('(1)/(2) + x');
    expect(parsed.features.hasFractions).toBe(true);
  });

  it('uses the configured mock sample and rejects invalid image URIs', async () => {
    const result = await extractMathText(
      'data:image/png;base64,AA==',
      { delayMs: 0, mockIndex: 0 }
    );

    expect(result.source).toBe('mock');
    await expect(extractMathText('not-an-image', { delayMs: 0 })).rejects.toThrow(
      'valid image'
    );
  });

  it('falls back to LaTeX returned by the OCR provider', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        text: ' ',
        latex_styled: '\\frac{1}{2}',
      }),
    });

    const result = await extractMathText(
      'data:image/png;base64,AA==',
      { appId: 'test-id', appKey: 'test-key', timeoutMs: 1000 }
    );

    expect(result.text).toBe('(1)/(2)');
    expect(result.source).toBe('mathpix');
  });
});

describe('solver service', () => {
  it('solves an exact offline sample without inventing answers', async () => {
    const sample = SAMPLE_PROBLEMS[0];
    const result = await solveMathProblem(sample.question, { delayMs: 0 });

    expect(result.finalAnswer).toBe(sample.finalAnswer);
    expect(result.solutions).toEqual(sample.solutions);
    await expect(
      solveMathProblem('What is 3 + 4?', { delayMs: 0 })
    ).rejects.toThrow('not available in offline mode');
  });

  it('rejects invalid question types with a user-facing validation error', async () => {
    await expect(solveMathProblem({ question: 42 })).rejects.toThrow(
      'Please enter a math question'
    );
  });

  it('accepts a valid structured AI response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              topic: 'arithmetic',
              difficulty: 'easy',
              hints: ['Add the numbers.'],
              solutions: [{
                stepNumber: 1,
                title: 'Add',
                explanation: 'Three plus four is seven.',
                expression: '3 + 4 = 7',
              }],
              finalAnswer: '7',
            }),
          },
        }],
      }),
    });

    const result = await solveMathProblem('What is 3 + 4?', {
      apiKey: 'test-key',
    });

    expect(result.source).toBe('ai');
    expect(result.finalAnswer).toBe('7');
    expect(result.solutions).toHaveLength(1);
  });
});

describe('hint service', () => {
  it('clamps hint reveal counts and safely handles malformed input', () => {
    const hints = ['First clue', 'Second clue'];

    expect(revealNextHint(hints, -2).revealedHints).toEqual(['First clue']);
    expect(revealNextHint(hints, 20).nextCount).toBe(2);
    expect(revealNextHint(null, 0).revealedHints).toEqual([]);
    expect(getRevealedHints(hints, Number.NaN)).toEqual([]);
    expect(getHintsForProblem({ topic: 'geometry', hints: [null] })[0]).toContain(
      'geometric formula'
    );
  });
});

describe('practice service', () => {
  it('provides three questions and checks normalized answers', () => {
    const questions = getSimilarPracticeQuestions('algebra', 'easy');

    expect(questions).toHaveLength(3);
    expect(checkPracticeAnswer(questions[0], ' 5 ')).toBe(true);
    expect(checkPracticeAnswer(questions[0], '6')).toBe(false);
  });
});

describe('weakness report service', () => {
  it('reports topic accuracy and recommends practice from recorded results', () => {
    const report = buildWeaknessReport({
      topicStats: {
        algebra: { attempted: 4, correct: 1, incorrect: 3 },
        geometry: { attempted: 2, correct: 2, incorrect: 0 },
      },
    });

    expect(report.topics[0]).toMatchObject({
      topic: 'algebra',
      accuracy: 25,
      isWeak: true,
      recommendedDifficulty: 'easy',
    });
    expect(report.weakTopics.map(({ topic }) => topic)).toEqual(['algebra']);
    expect(buildWeaknessReport({ topicStats: {} }).topics).toEqual([]);
  });
});
