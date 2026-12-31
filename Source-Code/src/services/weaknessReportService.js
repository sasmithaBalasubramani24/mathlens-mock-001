const WEAK_ACCURACY_THRESHOLD = 70;

export function buildWeaknessReport(progress = {}) {
  const topics = Object.entries(progress.topicStats || {})
    .map(([topic, stats]) => {
      const attempted = Number(stats.attempted) || 0;
      const correct = Number(stats.correct) || 0;
      const incorrect = Number(stats.incorrect) || 0;
      const accuracy = attempted
        ? Math.round((correct / attempted) * 100)
        : 0;

      return {
        topic,
        attempted,
        correct,
        incorrect,
        accuracy,
        isWeak: attempted > 0 && accuracy < WEAK_ACCURACY_THRESHOLD,
        recommendedDifficulty:
          accuracy < 50 ? 'easy' : accuracy < 85 ? 'medium' : 'hard',
        suggestion:
          accuracy < 50
            ? `Review core ${topic} concepts, then practise at easy difficulty. ${incorrect} of your ${attempted} answers were incorrect.`
            : accuracy < WEAK_ACCURACY_THRESHOLD
              ? `Build confidence with more ${topic} practice at medium difficulty. You have ${correct} correct answers out of ${attempted}.`
              : accuracy < 85
                ? `Keep practising ${topic} at medium difficulty to improve on your ${accuracy}% accuracy.`
                : `You are strong in ${topic} with ${accuracy}% accuracy. Try hard questions to stretch your skills.`,
      };
    })
    .filter((topic) => topic.attempted > 0)
    .sort(
      (first, second) =>
        first.accuracy - second.accuracy ||
        second.attempted - first.attempted
    );

  return {
    topics,
    weakTopics: topics.filter((topic) => topic.isWeak),
    suggestions:
      topics.length > 0 && topics.every((topic) => !topic.isWeak)
        ? topics.slice(0, 1)
        : topics.filter((topic) => topic.isWeak),
    weakAccuracyThreshold: WEAK_ACCURACY_THRESHOLD,
  };
}

export default { buildWeaknessReport };
