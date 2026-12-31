import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import { createProblem, DIFFICULTY_LEVELS, MATH_TOPICS } from '../models/problem';

const DEFAULT_MATHPIX_URL = 'https://api.mathpix.com/v3/text';
const DEFAULT_TIMEOUT_MS = 15000;
const ALLOWED_URI_PREFIXES = ['file://', 'content://', 'ph://', 'data:image/', 'https://', 'http://'];

const MOCK_OCR_RESULTS = SAMPLE_PROBLEMS.map((problem, index) => ({
  id: problem.id,
  text: problem.question,
  topic: problem.topic,
  difficulty: problem.difficulty,
  confidence: Number((0.97 - index * 0.02).toFixed(2)),
  problem,
}));

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidImageUri(imageUri) {
  if (!imageUri || typeof imageUri !== 'string') return false;
  const trimmed = imageUri.trim();
  return ALLOWED_URI_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

/**
 * Normalizes LaTeX / OCR output into readable mathematical text and detects
 * supported math features: numbers, operations, fractions, and equations.
 */
export function parseMathFeatures(rawText = '', rawLatex = '') {
  const textSource =
    typeof rawText === 'string' && rawText.trim()
      ? rawText
      : typeof rawLatex === 'string'
        ? rawLatex
        : '';
  const source = textSource.trim();

  // Convert common LaTeX fractions and operators into readable plain math
  const normalizedText = source
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\[()[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const hasNumbers = /\d/.test(normalizedText);
  const hasOperations = /[+\-×÷*/^·]/.test(normalizedText);
  const hasFractions =
    /\\frac\{/.test(source) || /\(?[a-zA-Z0-9]+\)?\s*\/\s*\(?[a-zA-Z0-9]+\)?/.test(normalizedText);
  const hasEquations = /[=<>≤≥≠]/.test(normalizedText);

  return {
    normalizedText,
    latex: typeof rawLatex === 'string' ? rawLatex : '',
    features: {
      hasNumbers,
      hasOperations,
      hasFractions,
      hasEquations,
    },
  };
}

function inferTopicFromMath(text) {
  const lower = text.toLowerCase();
  if (/d\/dx|∫|derivative|integral|lim/.test(lower)) return MATH_TOPICS.CALCULUS;
  if (/triangle|angle|circle|area|perimeter|cm|radius/.test(lower)) return MATH_TOPICS.GEOMETRY;
  if (/mean|median|mode|probability|variance/.test(lower)) return MATH_TOPICS.STATISTICS;
  if (/[a-z]\s*[=+\-^]|[a-z]\^?2/.test(lower)) return MATH_TOPICS.ALGEBRA;
  return MATH_TOPICS.ARITHMETIC;
}

async function imageUriToDataUrl(imageUri) {
  if (imageUri.startsWith('data:image/')) {
    return imageUri;
  }

  const response = await fetch(imageUri);
  if (!response.ok) {
    throw new Error('IMAGE_READ_FAILED');
  }

  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('IMAGE_READ_FAILED'));
      }
    };
    reader.onerror = () => reject(new Error('IMAGE_READ_FAILED'));
    reader.readAsDataURL(blob);
  });
}

function selectMockResult(imageUri, mockIndex) {
  if (typeof mockIndex === 'number' && MOCK_OCR_RESULTS[mockIndex]) {
    return MOCK_OCR_RESULTS[mockIndex];
  }

  const uri = String(imageUri || '').toLowerCase();
  if (uri.includes('triangle') || uri.includes('geom')) return MOCK_OCR_RESULTS[1];
  if (uri.includes('quad') || uri.includes('x2')) return MOCK_OCR_RESULTS[2];
  if (uri.includes('calc') || uri.includes('deriv')) return MOCK_OCR_RESULTS[3];
  if (uri.includes('stat') || uri.includes('mean')) return MOCK_OCR_RESULTS[4];
  if (uri.includes('percent') || uri.includes('sale')) return MOCK_OCR_RESULTS[5];

  let hash = 0;
  for (let i = 0; i < uri.length; i += 1) {
    hash = (hash + uri.charCodeAt(i)) % MOCK_OCR_RESULTS.length;
  }
  return MOCK_OCR_RESULTS[hash] || MOCK_OCR_RESULTS[0];
}

function toSafeOcrError(err) {
  const code = err?.message || '';
  if (err?.name === 'AbortError') {
    return new Error(
      'OCR request timed out. Please check your connection and try again.'
    );
  }
  if (code === 'IMAGE_READ_FAILED') {
    return new Error(
      'Could not read the selected image. Please retake or choose another photo.'
    );
  }
  if (code === 'NO_MATH_DETECTED') {
    return new Error(
      'No mathematical expression was detected. Please crop closer and ensure good lighting.'
    );
  }
  if (code === 'PROVIDER_UNAVAILABLE') {
    return new Error(
      'Math recognition service is temporarily unavailable. Please try again shortly.'
    );
  }
  return new Error(
    'Unable to recognise the math question right now. Please try again.'
  );
}

/**
 * Calls the Mathpix OCR API for handwritten and printed mathematics.
 * Never exposes credentials or raw provider internals in thrown errors.
 */
async function callMathpixProvider(imageUri, { appId, appKey, apiUrl, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const src = await imageUriToDataUrl(imageUri);

    const response = await fetch(apiUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        app_id: appId,
        app_key: appKey,
      },
      body: JSON.stringify({
        src,
        formats: ['text', 'latex_styled'],
        data_options: {
          include_asciimath: true,
          include_latex: true,
        },
      }),
    });

    if (!response.ok) {
      throw new Error('PROVIDER_UNAVAILABLE');
    }

    const payload = await response.json();
    if (payload?.error || (!payload?.text && !payload?.latex_styled)) {
      throw new Error('NO_MATH_DETECTED');
    }

    const parsed = parseMathFeatures(payload.text, payload.latex_styled);
    if (!parsed.normalizedText) {
      throw new Error('NO_MATH_DETECTED');
    }

    const topic = inferTopicFromMath(parsed.normalizedText);
    const problem = createProblem({
      id: `ocr-${Date.now()}`,
      image: imageUri,
      question: parsed.normalizedText,
      topic,
      difficulty: DIFFICULTY_LEVELS.MEDIUM,
      hints: [
        'Identify the numbers, operations, and any unknown variables in the expression.',
        'Simplify one step at a time following order of operations.',
      ],
      solutions: [],
    });

    return {
      text: parsed.normalizedText,
      latex: parsed.latex,
      features: parsed.features,
      confidence: typeof payload.confidence === 'number' ? payload.confidence : 0.9,
      topic,
      difficulty: problem.difficulty,
      problem,
      imageUri,
      source: 'mathpix',
    };
  } catch (err) {
    throw toSafeOcrError(err);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extracts handwritten or printed mathematical text from an image URI.
 * Uses the configured OCR provider (Mathpix) when credentials are present,
 * and falls back to mock responses when `allowMockFallback` is enabled.
 *
 * @param {string} imageUri
 * @param {{
 *   appId?: string,
 *   appKey?: string,
 *   apiUrl?: string,
 *   timeoutMs?: number,
 *   allowMockFallback?: boolean,
 *   delayMs?: number,
 *   mockIndex?: number,
 *   simulateError?: boolean,
 * }} [options]
 */
export async function extractMathText(imageUri, options = {}) {
  const {
    appId = process.env.EXPO_PUBLIC_MATHPIX_APP_ID,
    appKey = process.env.EXPO_PUBLIC_MATHPIX_APP_KEY,
    apiUrl = process.env.EXPO_PUBLIC_OCR_API_URL || DEFAULT_MATHPIX_URL,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    allowMockFallback = true,
    delayMs = 800,
    mockIndex,
    simulateError = false,
  } = options;

  if (!isValidImageUri(imageUri)) {
    throw new Error('Please capture or select a valid image before recognising.');
  }

  if (simulateError) {
    throw new Error(
      'Could not read mathematical text from the image. Please retake in better lighting.'
    );
  }

  if (appId && appKey) {
    return callMathpixProvider(imageUri, {
      appId,
      appKey,
      apiUrl,
      timeoutMs,
    });
  }

  if (!allowMockFallback) {
    throw new Error(
      'Math recognition is not configured. Please add OCR credentials to continue.'
    );
  }

  if (delayMs > 0) {
    await sleep(delayMs);
  }

  const matched = selectMockResult(imageUri, mockIndex);
  const parsed = parseMathFeatures(matched.text);

  return {
    text: parsed.normalizedText || matched.text,
    latex: parsed.latex,
    features: parsed.features,
    confidence: matched.confidence,
    topic: matched.topic,
    difficulty: matched.difficulty,
    problem: {
      ...matched.problem,
      image: imageUri,
    },
    imageUri,
    source: 'mock',
  };
}

export const recogniseMathFromImage = extractMathText;

export default {
  extractMathText,
  recogniseMathFromImage,
  parseMathFeatures,
};
