import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_STORAGE_KEY = '@mathlens/reveal-progress';

const EMPTY_PROGRESS = {
  hintsUsed: 0,
  answersRevealed: 0,
  records: [],
};

export async function getLearningProgress() {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      hintsUsed: Number(parsed?.hintsUsed) || 0,
      answersRevealed: Number(parsed?.answersRevealed) || 0,
      records: Array.isArray(parsed?.records) ? parsed.records : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

async function saveProgress(update) {
  const current = await getLearningProgress();
  const next =
    typeof update === 'function' ? update(current) : { ...current, ...update };
  await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function trackHintUsed(question) {
  const normalizedQuestion = String(question || '');
  return saveProgress((current) => {
    const existing = current.records.find(
      (record) => record.question === normalizedQuestion
    );
    const record = {
      question: normalizedQuestion,
      hintsUsed: (existing?.hintsUsed || 0) + 1,
      answerRevealed: Boolean(existing?.answerRevealed),
      updatedAt: new Date().toISOString(),
    };
    return {
      ...current,
      hintsUsed: current.hintsUsed + 1,
      records: [
        record,
        ...current.records.filter(
          (item) => item.question !== normalizedQuestion
        ),
      ],
    };
  });
}

export async function trackAnswerRevealed(question) {
  const normalizedQuestion = String(question || '');
  return saveProgress((current) => {
    const existing = current.records.find(
      (record) => record.question === normalizedQuestion
    );
    if (existing?.answerRevealed) return current;

    const record = {
      question: normalizedQuestion,
      hintsUsed: existing?.hintsUsed || 0,
      answerRevealed: true,
      updatedAt: new Date().toISOString(),
    };
    return {
      ...current,
      answersRevealed: current.answersRevealed + 1,
      records: [
        record,
        ...current.records.filter(
          (item) => item.question !== normalizedQuestion
        ),
      ],
    };
  });
}
