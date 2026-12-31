import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_STORAGE_PREFIX = '@mathlens/history/';

function getStorageKey(userId) {
  const normalizedUserId = String(userId || '').trim();
  if (!normalizedUserId) {
    throw new Error('A signed-in user is required to access learning history.');
  }
  return `${HISTORY_STORAGE_PREFIX}${encodeURIComponent(normalizedUserId)}`;
}

function getRecordId(question) {
  return question.trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function getLearningHistory(userId) {
  const raw = await AsyncStorage.getItem(getStorageKey(userId));
  if (!raw) return [];

  const records = JSON.parse(raw);
  if (!Array.isArray(records)) {
    throw new Error('Saved learning history is not in a readable format.');
  }

  return records
    .filter(
      (record) =>
        record &&
        typeof record.id === 'string' &&
        typeof record.question === 'string'
    )
    .sort(
      (first, second) =>
        new Date(second.solvedAt).getTime() -
        new Date(first.solvedAt).getTime()
    );
}

export async function saveSolvedProblem(userId, problem) {
  if (
    !problem ||
    typeof problem.question !== 'string' ||
    !problem.question.trim() ||
    !Array.isArray(problem.solutions) ||
    !problem.finalAnswer
  ) {
    throw new Error('A complete solved problem is required for history.');
  }

  const key = getStorageKey(userId);
  const history = await getLearningHistory(userId);
  const id = getRecordId(problem.question);
  const previous = history.find((record) => record.id === id);
  const solvedProblem = {
    id,
    question: problem.question.trim(),
    topic: String(problem.topic || 'algebra').toLowerCase(),
    difficulty: String(problem.difficulty || 'easy').toLowerCase(),
    finalAnswer: String(problem.finalAnswer),
    solutions: problem.solutions.map((step, index) => ({
      stepNumber: Number(step.stepNumber) || index + 1,
      title: String(step.title || ''),
      explanation: String(step.explanation || ''),
      expression: String(step.expression || ''),
    })),
    solvedAt: new Date().toISOString(),
    isBookmarked: Boolean(previous?.isBookmarked),
  };
  const updatedHistory = [
    solvedProblem,
    ...history.filter((record) => record.id !== id),
  ];

  await AsyncStorage.setItem(key, JSON.stringify(updatedHistory));
  return solvedProblem;
}

export async function toggleHistoryBookmark(userId, recordId) {
  const key = getStorageKey(userId);
  const history = await getLearningHistory(userId);
  let found = false;
  const updatedHistory = history.map((record) => {
    if (record.id !== recordId) return record;
    found = true;
    return { ...record, isBookmarked: !record.isBookmarked };
  });

  if (!found) {
    throw new Error('This saved problem could not be found in your history.');
  }

  await AsyncStorage.setItem(key, JSON.stringify(updatedHistory));
  return updatedHistory;
}

export default {
  getLearningHistory,
  saveSolvedProblem,
  toggleHistoryBookmark,
};
