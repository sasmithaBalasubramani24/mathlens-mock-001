import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROGRESS_STORAGE_KEY = '@mathlens/progress-v1';
const LEGACY_PROGRESS_STORAGE_KEY = '@mathlens/reveal-progress';

const EMPTY_PROGRESS = {
  attempted: 0,
  correct: 0,
  incorrect: 0,
  topicsPractised: [],
  topicStats: {},
  hintsUsed: 0,
  answersRevealed: 0,
};

const ProgressContext = createContext(null);

function normalizeProgress(value) {
  const topicStats =
    value?.topicStats &&
    typeof value.topicStats === 'object' &&
    !Array.isArray(value.topicStats)
      ? Object.fromEntries(
          Object.entries(value.topicStats)
            .filter(([, stats]) => stats && typeof stats === 'object')
            .map(([topic, stats]) => [
              topic,
              {
                attempted: Math.max(0, Number(stats.attempted) || 0),
                correct: Math.max(0, Number(stats.correct) || 0),
                incorrect: Math.max(0, Number(stats.incorrect) || 0),
              },
            ])
        )
      : {};

  return {
    attempted: Math.max(0, Number(value?.attempted) || 0),
    correct: Math.max(0, Number(value?.correct) || 0),
    incorrect: Math.max(0, Number(value?.incorrect) || 0),
    topicsPractised: Array.isArray(value?.topicsPractised)
      ? [...new Set(value.topicsPractised.filter((topic) => typeof topic === 'string'))]
      : [],
    topicStats,
    hintsUsed: Math.max(0, Number(value?.hintsUsed) || 0),
    answersRevealed: Math.max(0, Number(value?.answersRevealed) || 0),
  };
}

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState('');
  const progressRef = useRef(EMPTY_PROGRESS);
  const writeQueueRef = useRef(Promise.resolve());

  useEffect(() => {
    let isMounted = true;

    async function restoreProgress() {
      try {
        const stored = await AsyncStorage.getItem(PROGRESS_STORAGE_KEY);
        let restored;

        if (stored) {
          restored = normalizeProgress(JSON.parse(stored));
        } else {
          const legacyStored = await AsyncStorage.getItem(
            LEGACY_PROGRESS_STORAGE_KEY
          );
          const legacy = legacyStored ? JSON.parse(legacyStored) : null;
          restored = normalizeProgress({
            hintsUsed: legacy?.hintsUsed,
            answersRevealed: legacy?.answersRevealed,
          });
          if (legacyStored) {
            await AsyncStorage.setItem(
              PROGRESS_STORAGE_KEY,
              JSON.stringify(restored)
            );
          }
        }

        if (isMounted) {
          progressRef.current = restored;
          setProgress(restored);
          setStorageError('');
        }
      } catch {
        if (isMounted) {
          setStorageError('Could not restore saved learning progress.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    restoreProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const updateProgress = useCallback((update) => {
    const operation = writeQueueRef.current.then(async () => {
      const next = normalizeProgress(update(progressRef.current));
      try {
        await AsyncStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        setStorageError('Could not save learning progress. Please try again.');
        throw error;
      }
      progressRef.current = next;
      setProgress(next);
      setStorageError('');
      return next;
    });

    writeQueueRef.current = operation.then(
      () => undefined,
      () => undefined
    );
    return operation;
  }, []);

  const recordQuestionAttempt = useCallback(
    (topic, isCorrect) =>
      updateProgress((current) => {
        const normalizedTopic = String(topic || '').trim().toLowerCase();
        return {
          ...current,
          attempted: current.attempted + 1,
          correct: current.correct + (isCorrect ? 1 : 0),
          incorrect: current.incorrect + (isCorrect ? 0 : 1),
          topicStats: normalizedTopic
            ? {
                ...current.topicStats,
                [normalizedTopic]: {
                  attempted:
                    (current.topicStats[normalizedTopic]?.attempted || 0) + 1,
                  correct:
                    (current.topicStats[normalizedTopic]?.correct || 0) +
                    (isCorrect ? 1 : 0),
                  incorrect:
                    (current.topicStats[normalizedTopic]?.incorrect || 0) +
                    (isCorrect ? 0 : 1),
                },
              }
            : current.topicStats,
          topicsPractised:
            normalizedTopic &&
            !current.topicsPractised.includes(normalizedTopic)
              ? [...current.topicsPractised, normalizedTopic]
              : current.topicsPractised,
        };
      }),
    [updateProgress]
  );

  const recordHintUsed = useCallback(
    () =>
      updateProgress((current) => ({
        ...current,
        hintsUsed: current.hintsUsed + 1,
      })),
    [updateProgress]
  );

  const recordAnswerRevealed = useCallback(
    () =>
      updateProgress((current) => ({
        ...current,
        answersRevealed: current.answersRevealed + 1,
      })),
    [updateProgress]
  );

  return (
    <ProgressContext.Provider
      value={{
        progress,
        isLoading,
        storageError,
        recordQuestionAttempt,
        recordHintUsed,
        recordAnswerRevealed,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider.');
  }
  return context;
}

export default ProgressContext;
