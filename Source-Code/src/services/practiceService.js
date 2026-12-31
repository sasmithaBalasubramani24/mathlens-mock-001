const PRACTICE_QUESTIONS = {
  algebra: {
    easy: [
      {
        question: 'Solve for x: 3x + 4 = 19',
        answer: '5',
        explanation: 'Subtract 4 from both sides, then divide 15 by 3. So x = 5.',
      },
      {
        question: 'Solve for x: 5x - 7 = 18',
        answer: '5',
        explanation: 'Add 7 to both sides to get 5x = 25, then divide by 5. So x = 5.',
      },
      {
        question: 'Solve for x: x / 4 + 3 = 8',
        answer: '20',
        explanation: 'Subtract 3 to get x / 4 = 5, then multiply both sides by 4. So x = 20.',
      },
    ],
    medium: [
      {
        question: 'Solve: x² - 7x + 12 = 0',
        answer: '3, 4',
        acceptedAnswers: ['4, 3', 'x = 3, x = 4', 'x = 4, x = 3'],
        explanation: 'Factor as (x - 3)(x - 4) = 0, so x = 3 or x = 4.',
      },
      {
        question: 'Solve: 2x² - 8x = 0',
        answer: '0, 4',
        acceptedAnswers: ['4, 0', 'x = 0, x = 4', 'x = 4, x = 0'],
        explanation: 'Factor as 2x(x - 4) = 0. Therefore x = 0 or x = 4.',
      },
      {
        question: 'Solve: x² + x - 12 = 0',
        answer: '-4, 3',
        acceptedAnswers: ['3, -4', 'x = -4, x = 3', 'x = 3, x = -4'],
        explanation: 'Factor as (x + 4)(x - 3) = 0, giving x = -4 or x = 3.',
      },
    ],
    hard: [
      {
        question: 'Solve for x: 3(x - 2) + 4 = 19',
        answer: '7',
        explanation: 'Expand and simplify: 3x - 2 = 19. Add 2, then divide by 3 to get x = 7.',
      },
      {
        question: 'Solve for x: 2(x + 5) - 3 = 17',
        answer: '5',
        explanation: 'Expand to 2x + 7 = 17. Subtract 7 and divide by 2, so x = 5.',
      },
      {
        question: 'Solve for x: x / 3 + 4 = 9',
        answer: '15',
        explanation: 'Subtract 4 to get x / 3 = 5, then multiply by 3. So x = 15.',
      },
    ],
  },
  arithmetic: {
    easy: [
      { question: 'Calculate: 25 + 17', answer: '42', explanation: 'Add the tens and ones: 25 + 17 = 42.' },
      { question: 'Calculate: 64 - 29', answer: '35', explanation: 'Subtract 30, then add 1 back: 64 - 30 + 1 = 35.' },
      { question: 'Calculate: 8 × 7', answer: '56', explanation: 'Eight groups of seven make 56.' },
    ],
    medium: [
      { question: 'Find 15% of 200.', answer: '30', explanation: 'Convert 15% to 0.15, then calculate 0.15 × 200 = 30.' },
      { question: 'Find 3/4 of 80.', answer: '60', explanation: 'Divide 80 by 4 to get 20, then multiply by 3: 60.' },
      { question: 'Find 18% of 150.', answer: '27', explanation: 'Convert 18% to 0.18, then calculate 0.18 × 150 = 27.' },
    ],
    hard: [
      { question: 'Calculate: 2/3 + 1/6', answer: '5/6', explanation: 'Use denominator 6: 2/3 = 4/6. Then 4/6 + 1/6 = 5/6.' },
      { question: 'Calculate: 5/8 - 1/4', answer: '3/8', explanation: 'Rewrite 1/4 as 2/8. Then 5/8 - 2/8 = 3/8.' },
      { question: 'Calculate: 3/5 of 25', answer: '15', explanation: 'Divide 25 by 5 to get 5, then multiply by 3: 15.' },
    ],
  },
  geometry: {
    easy: [
      { question: 'Find the area of a rectangle with length 9 cm and width 4 cm.', answer: '36', acceptedAnswers: ['36 cm²', '36 cm2'], explanation: 'Area = length × width = 9 × 4 = 36 cm².' },
      { question: 'Find the area of a triangle with base 10 cm and height 6 cm.', answer: '30', acceptedAnswers: ['30 cm²', '30 cm2'], explanation: 'Area = 1/2 × base × height = 1/2 × 10 × 6 = 30 cm².' },
      { question: 'Find the area of a square with side length 7 cm.', answer: '49', acceptedAnswers: ['49 cm²', '49 cm2'], explanation: 'Area = side × side = 7 × 7 = 49 cm².' },
    ],
    medium: [
      { question: 'Find the circumference of a circle with radius 7 cm. Use π = 22/7.', answer: '44', acceptedAnswers: ['44 cm'], explanation: 'Circumference = 2πr = 2 × 22/7 × 7 = 44 cm.' },
      { question: 'Find the area of a circle with radius 7 cm. Use π = 22/7.', answer: '154', acceptedAnswers: ['154 cm²', '154 cm2'], explanation: 'Area = πr² = 22/7 × 7² = 154 cm².' },
      { question: 'Find the perimeter of a rectangle with length 12 cm and width 5 cm.', answer: '34', acceptedAnswers: ['34 cm'], explanation: 'Perimeter = 2(length + width) = 2(12 + 5) = 34 cm.' },
    ],
    hard: [
      { question: 'A right triangle has legs 9 cm and 12 cm. Find its hypotenuse.', answer: '15', acceptedAnswers: ['15 cm'], explanation: 'By Pythagoras, c² = 9² + 12² = 225, so c = 15 cm.' },
      { question: 'A right triangle has legs 8 cm and 15 cm. Find its hypotenuse.', answer: '17', acceptedAnswers: ['17 cm'], explanation: 'By Pythagoras, c² = 8² + 15² = 289, so c = 17 cm.' },
      { question: 'A rectangle is 12 cm long and 9 cm wide. Find its diagonal.', answer: '15', acceptedAnswers: ['15 cm'], explanation: 'The diagonal is the hypotenuse: √(12² + 9²) = √225 = 15 cm.' },
    ],
  },
  statistics: {
    easy: [
      { question: 'Find the mean of 4, 6, and 8.', answer: '6', explanation: 'Mean = (4 + 6 + 8) / 3 = 18 / 3 = 6.' },
      { question: 'Find the median of 3, 9, 4, 7, and 5.', answer: '5', explanation: 'Sort the values as 3, 4, 5, 7, 9. The middle value is 5.' },
      { question: 'Find the mode of 2, 3, 3, 4, and 5.', answer: '3', explanation: 'The mode is the value that appears most often. 3 appears twice.' },
    ],
    medium: [
      { question: 'Find the mean of 12, 15, 18, and 19.', answer: '16', explanation: 'Add to get 64, then divide by 4: the mean is 16.' },
      { question: 'Find the range of 7, 13, 4, 20, and 11.', answer: '16', explanation: 'Range = largest - smallest = 20 - 4 = 16.' },
      { question: 'Find the median of 14, 8, 3, 11, 6, and 10.', answer: '9', explanation: 'Sorted values are 3, 6, 8, 10, 11, 14. Median = (8 + 10) / 2 = 9.' },
    ],
    hard: [
      { question: 'A bag has 5 red and 3 blue balls. What is the probability of drawing a blue ball? Give a fraction.', answer: '3/8', acceptedAnswers: ['0.375', '37.5%'], explanation: 'There are 3 blue balls out of 8 total, so the probability is 3/8.' },
      { question: 'A fair six-sided die is rolled. What is the probability of rolling a number greater than 4?', answer: '1/3', acceptedAnswers: ['2/6', '0.3333', '0.333', '33.33%'], explanation: 'The outcomes greater than 4 are 5 and 6, so the probability is 2/6 = 1/3.' },
      { question: 'Find the mean of 5, 8, 12, 15, and 20.', answer: '12', explanation: 'The sum is 60. Divide by 5 values to get a mean of 12.' },
    ],
  },
  calculus: {
    easy: [
      { question: 'Differentiate f(x) = x³.', answer: '3x²', acceptedAnswers: ['3x^2', '3*x^2'], explanation: 'By the power rule, d/dx(xⁿ) = nxⁿ⁻¹. Therefore f′(x) = 3x².' },
      { question: 'Differentiate f(x) = 4x².', answer: '8x', explanation: 'Multiply the coefficient by the exponent and reduce the exponent: 4 × 2x = 8x.' },
      { question: 'Differentiate f(x) = 7x.', answer: '7', explanation: 'The derivative of ax is a, so the derivative of 7x is 7.' },
    ],
    medium: [
      { question: 'Differentiate f(x) = 3x³ + 2x² - 5.', answer: '9x² + 4x', acceptedAnswers: ['9x^2 + 4x'], explanation: 'Differentiate each term: 9x² + 4x; the constant -5 differentiates to zero.' },
      { question: 'Differentiate f(x) = x⁴ - 2x.', answer: '4x³ - 2', acceptedAnswers: ['4x^3 - 2'], explanation: 'Apply the power rule to each term: d/dx(x⁴) = 4x³ and d/dx(-2x) = -2.' },
      { question: 'Find an antiderivative of 6x².', answer: '2x³ + C', acceptedAnswers: ['2x^3 + c', '2x^3'], explanation: 'Increase the power by one and divide by the new power: ∫6x² dx = 2x³ + C.' },
    ],
    hard: [
      { question: 'Differentiate f(x) = (x² + 1)³.', answer: '6x(x² + 1)²', acceptedAnswers: ['6x(x^2 + 1)^2', '6x*(x^2 + 1)^2'], explanation: 'Use the chain rule: 3(x² + 1)² × 2x = 6x(x² + 1)².' },
      { question: 'Find an antiderivative of 3x² + 2.', answer: 'x³ + 2x + C', acceptedAnswers: ['x^3 + 2x + c', 'x^3 + 2x'], explanation: 'Integrate term by term: ∫3x² dx = x³ and ∫2 dx = 2x, then add C.' },
      { question: 'Differentiate f(x) = (2x + 1)⁴.', answer: '8(2x + 1)³', acceptedAnswers: ['8(2x + 1)^3', '8*(2x + 1)^3'], explanation: 'Use the chain rule: 4(2x + 1)³ × 2 = 8(2x + 1)³.' },
    ],
  },
};

function normalizeAnswer(answer) {
  return String(answer || '')
    .toLowerCase()
    .replace(/[×·]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[²]/g, '^2')
    .replace(/[³]/g, '^3')
    .replace(/\s+/g, '')
    .replace(/x=/g, '')
    .replace(/\$/g, '');
}

function isEquivalentNumber(first, second) {
  const firstNumber = Number(first);
  const secondNumber = Number(second);
  return (
    Number.isFinite(firstNumber) &&
    Number.isFinite(secondNumber) &&
    Math.abs(firstNumber - secondNumber) <= 0.0001
  );
}

export function getSimilarPracticeQuestions(topic = 'algebra', difficulty = 'easy') {
  const normalizedTopic = String(topic || '').toLowerCase();
  const normalizedDifficulty = String(difficulty || '').toLowerCase();
  const questions =
    PRACTICE_QUESTIONS[normalizedTopic]?.[normalizedDifficulty];

  if (!questions) {
    throw new Error(
      `Practice questions are not available for ${normalizedTopic} at ${normalizedDifficulty} difficulty.`
    );
  }

  return questions.map((question, index) => ({
    ...question,
    id: `${normalizedTopic}-${normalizedDifficulty}-${index + 1}`,
    topic: normalizedTopic,
    difficulty: normalizedDifficulty,
  }));
}

export function checkPracticeAnswer(question, submittedAnswer) {
  if (!question || typeof submittedAnswer !== 'string') return false;

  const acceptedAnswers = [
    question.answer,
    ...(Array.isArray(question.acceptedAnswers)
      ? question.acceptedAnswers
      : []),
  ].map(normalizeAnswer);
  const normalizedSubmission = normalizeAnswer(submittedAnswer);
  if (!normalizedSubmission) return false;

  return acceptedAnswers.some(
    (answer) =>
      answer === normalizedSubmission ||
      isEquivalentNumber(answer, normalizedSubmission)
  );
}

export default {
  getSimilarPracticeQuestions,
  checkPracticeAnswer,
};
