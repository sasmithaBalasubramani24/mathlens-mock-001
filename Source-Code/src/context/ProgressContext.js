import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const PROGRESS_STORAGE_PREFIX = '@mathlens/progress-v1/';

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
  const { user, isLoading: isAuthLoading } = useAuth();
  const storageKey = user?.id
    ? `${PROGRESS_STORAGE_PREFIX}${encodeURIComponent(user.id)}`
    : null;
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  const [loadedStorageKey, setLoadedStorageKey] = useState(undefined);
  const [storageError, setStorageError] = useState('');
  const progressRef = useRef(EMPTY_PROGRESS);
  const writeQueueRef = useRef(Promise.resolve());
  const activeStorageKeyRef = useRef(null);

  useEffect(() => {
    if (isAuthLoading) return undefined;

    let isMounted = true;
    activeStorageKeyRef.current = storageKey;
    progressRef.current = EMPTY_PROGRESS;
    setProgress(EMPTY_PROGRESS);
    setStorageError('');

    async function restoreProgress() {
      if (!storageKey) {
        setLoadedStorageKey(null);
        return;
      }

      try {
        const stored = await AsyncStorage.getItem(storageKey);
        const restored = stored
          ? normalizeProgress(JSON.parse(stored))
          : EMPTY_PROGRESS;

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
        if (isMounted) setLoadedStorageKey(storageKey);
      }
    }

    restoreProgress();
    return () => {
      isMounted = false;
      if (activeStorageKeyRef.current === storageKey) {
        activeStorageKeyRef.current = null;
      }
    };
  }, [isAuthLoading, storageKey]);

  const updateProgress = useCallback((update) => {
    const operation = writeQueueRef.current.then(async () => {
      if (
        !storageKey ||
        activeStorageKeyRef.current !== storageKey ||
        loadedStorageKey !== storageKey
      ) {
        throw new Error('Learning progress is not ready for this account.');
      }

      const next = normalizeProgress(update(progressRef.current));
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      } catch (error) {
        if (activeStorageKeyRef.current === storageKey) {
          setStorageError('Could not save learning progress. Please try again.');
        }
        throw error;
      }
      if (activeStorageKeyRef.current !== storageKey) return progressRef.current;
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
  }, [loadedStorageKey, storageKey]);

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
        isLoading: isAuthLoading || loadedStorageKey !== storageKey,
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
