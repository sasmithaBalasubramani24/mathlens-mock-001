import {
  createProblem,
  DIFFICULTY_LEVELS,
  MATH_TOPICS,
} from '../models/problem';

export const SAMPLE_PROBLEMS = [
  createProblem({
    id: 'prob-1',
    image: 'https://dummyimage.com/600x320/EEF0FF/3E42C7&text=2x+%2B+5+%3D+15',
    question: 'Solve for x: 2x + 5 = 15',
    topic: MATH_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'Start by isolating the term with x on the left side.',
      'Subtract 5 from both sides of the equation.',
      'Divide both sides by 2 to find x.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Subtract 5 from both sides',
        explanation:
          'Undo the +5 on the left side by subtracting 5 from both sides to keep the equation balanced.',
        expression: '2x + 5 - 5 = 15 - 5  =>  2x = 10',
      },
      {
        stepNumber: 2,
        title: 'Divide both sides by 2',
        explanation:
          'Divide both sides by the coefficient of x (which is 2) to isolate x.',
        expression: '2x / 2 = 10 / 2  =>  x = 5',
      },
      {
        stepNumber: 3,
        title: 'Verify the answer',
        explanation:
          'Substitute x = 5 back into the original equation to confirm both sides are equal.',
        expression: '2(5) + 5 = 10 + 5 = 15',
      },
    ],
    finalAnswer: 'x = 5',
  }),

  createProblem({
    id: 'prob-2',
    image: 'https://dummyimage.com/600x320/E6FAF7/14B8A6&text=Area+of+Triangle',
    question:
      'Find the area of a triangle with a base of 12 cm and a height of 8 cm.',
    topic: MATH_TOPICS.GEOMETRY,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'Recall the formula for the area of a triangle: Area = (1/2) × base × height.',
      'Multiply the base (12) by the height (8) first, then divide by 2.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Write down the area formula',
        explanation:
          'The area of any triangle is half the product of its base and perpendicular height.',
        expression: 'Area = (1 / 2) × base × height',
      },
      {
        stepNumber: 2,
        title: 'Substitute the given values',
        explanation: 'Plug in base = 12 cm and height = 8 cm.',
        expression: 'Area = (1 / 2) × 12 × 8',
      },
      {
        stepNumber: 3,
        title: 'Simplify to get the area',
        explanation: 'Multiply 6 by 8 and include square centimetres.',
        expression: 'Area = 6 × 8 = 48 cm²',
      },
    ],
    finalAnswer: '48 cm²',
  }),

  createProblem({
    id: 'prob-3',
    image: 'https://dummyimage.com/600x320/EEF0FF/5B5FEF&text=x%C2%B2+-+5x+%2B+6+%3D+0',
    question: 'Solve the quadratic equation: x² - 5x + 6 = 0',
    topic: MATH_TOPICS.ALGEBRA,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: [
      'Look for two numbers that multiply to +6 and add up to -5.',
      'Try factoring the quadratic into the form (x - a)(x - b) = 0.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Find factor pairs of 6',
        explanation:
          'We need two numbers whose product is 6 and sum is -5. Those numbers are -2 and -3.',
        expression: '(-2) × (-3) = 6  and  (-2) + (-3) = -5',
      },
      {
        stepNumber: 2,
        title: 'Factor the quadratic expression',
        explanation: 'Rewrite the equation as a product of two binomials.',
        expression: '(x - 2)(x - 3) = 0',
      },
      {
        stepNumber: 3,
        title: 'Solve each factor for zero',
        explanation: 'Set each binomial equal to 0 and solve for x.',
        expression: 'x - 2 = 0 => x = 2   or   x - 3 = 0 => x = 3',
      },
    ],
    finalAnswer: 'x = 2, x = 3',
  }),

  createProblem({
    id: 'prob-4',
    image: 'https://dummyimage.com/600x320/F5EEFF/9B5DE5&text=d%2Fdx+(3x%C2%B3+%2B+4x)',
    question: 'Find the derivative of f(x) = 3x³ + 4x - 7 with respect to x.',
    topic: MATH_TOPICS.CALCULUS,
    difficulty: DIFFICULTY_LEVELS.MEDIUM,
    hints: [
      'Apply the power rule: d/dx(xⁿ) = n·xⁿ⁻¹ to each term.',
      'Remember that the derivative of any constant (like -7) is 0.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Differentiate the first term (3x³)',
        explanation:
          'Multiply the exponent 3 by the coefficient 3, then reduce the exponent by 1.',
        expression: 'd/dx(3x³) = 3 × 3x² = 9x²',
      },
      {
        stepNumber: 2,
        title: 'Differentiate the remaining terms',
        explanation:
          'The derivative of 4x is 4, and the derivative of the constant -7 is 0.',
        expression: 'd/dx(4x) = 4,   d/dx(-7) = 0',
      },
      {
        stepNumber: 3,
        title: 'Combine the derivatives',
        explanation: 'Sum the derivative of each term to get f′(x).',
        expression: "f'(x) = 9x² + 4",
      },
    ],
    finalAnswer: "f'(x) = 9x² + 4",
  }),

  createProblem({
    id: 'prob-5',
    image: 'https://dummyimage.com/600x320/FFF8E1/D99B00&text=Mean+%26+Median',
    question: 'Find the mean and median of the data set: 4, 8, 6, 10, 12.',
    topic: MATH_TOPICS.STATISTICS,
    difficulty: DIFFICULTY_LEVELS.EASY,
    hints: [
      'For the mean, add all numbers together and divide by how many numbers there are.',
      'For the median, sort the numbers from smallest to largest first and pick the middle value.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Calculate the mean',
        explanation: 'Sum all 5 values and divide by 5.',
        expression: 'Mean = (4 + 8 + 6 + 10 + 12) / 5 = 40 / 5 = 8',
      },
      {
        stepNumber: 2,
        title: 'Sort the data set',
        explanation: 'Arrange the numbers in ascending order to find the median.',
        expression: '4, 6, 8, 10, 12',
      },
      {
        stepNumber: 3,
        title: 'Identify the middle value',
        explanation: 'With 5 numbers, the 3rd value is the median.',
        expression: 'Median = 8',
      },
    ],
    finalAnswer: 'Mean = 8, Median = 8',
  }),

  createProblem({
    id: 'prob-6',
    image: 'https://dummyimage.com/600x320/FFF0F0/E04848&text=25%25+of+240',
    question:
      'A jacket originally costs $240 and is on sale for 25% off. What is the sale price?',
    topic: MATH_TOPICS.ARITHMETIC,
    difficulty: DIFFICULTY_LEVELS.HARD,
    hints: [
      'First find 25% of 240 (hint: 25% is the same as 1/4).',
      'Subtract the discount amount from the original price of $240.',
    ],
    solutions: [
      {
        stepNumber: 1,
        title: 'Calculate the discount amount',
        explanation: 'Convert 25% to 0.25 (or 1/4) and multiply by $240.',
        expression: 'Discount = 0.25 × 240 = $60',
      },
      {
        stepNumber: 2,
        title: 'Subtract the discount from the original price',
        explanation: 'Take away $60 from $240 to get the final sale price.',
        expression: 'Sale Price = 240 - 60 = $180',
      },
    ],
    finalAnswer: '$180',
  }),
];

export default SAMPLE_PROBLEMS;
