import { useCallback, useEffect, useMemo, useState } from 'react';
import { PATTERN2_VERBS, VERB_CATEGORY_ORDER } from '../data/verbs';
import {
  StudyProgressState,
  VerbCategory,
  VerbMasteryStatus,
  VerbProgressRecord,
} from '../types/study';

const STORAGE_KEY = 'pattern2_study_state_v1';

const VALID_VERB_IDS = new Set(PATTERN2_VERBS.map((v) => v.id));

const DEFAULT_PROGRESS_STATE: StudyProgressState = {
  verbProgress: {},
  wrongVerbIds: [],
  totalQuizAnswered: 0,
  totalQuizCorrect: 0,
};

function loadInitialState(): StudyProgressState {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    const sanitizedProgress: Record<string, VerbProgressRecord> = {};
    if (parsed.verbProgress && typeof parsed.verbProgress === 'object') {
      for (const [id, record] of Object.entries(parsed.verbProgress)) {
        if (VALID_VERB_IDS.has(id) && record && typeof record === 'object') {
          const status: VerbMasteryStatus =
            record.status === 'mastered' || record.status === 'review'
              ? record.status
              : 'unseen';
          sanitizedProgress[id] = {
            status,
            correctCount: typeof record.correctCount === 'number' ? record.correctCount : 0,
            wrongCount: typeof record.wrongCount === 'number' ? record.wrongCount : 0,
            lastStudiedAt: typeof record.lastStudiedAt === 'number' ? record.lastStudiedAt : Date.now(),
          };
        }
      }
    }
    const sanitizedWrongIds = Array.isArray(parsed.wrongVerbIds)
      ? Array.from(new Set(parsed.wrongVerbIds.filter((id): id is string => typeof id === 'string' && VALID_VERB_IDS.has(id))))
      : [];

    return {
      verbProgress: sanitizedProgress,
      wrongVerbIds: sanitizedWrongIds,
      totalQuizAnswered: typeof parsed.totalQuizAnswered === 'number' ? parsed.totalQuizAnswered : 0,
      totalQuizCorrect: typeof parsed.totalQuizCorrect === 'number' ? parsed.totalQuizCorrect : 0,
    };
  } catch {
    return DEFAULT_PROGRESS_STATE;
  }
}

export function useStudyProgress() {
  const [state, setState] = useState<StudyProgressState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const getVerbStatus = useCallback(
    (verbId: string): VerbMasteryStatus => {
      return state.verbProgress[verbId]?.status ?? 'unseen';
    },
    [state.verbProgress]
  );

  const markVerbMastered = useCallback((verbId: string) => {
    setState((prev) => {
      const existing = prev.verbProgress[verbId];
      return {
        ...prev,
        verbProgress: {
          ...prev.verbProgress,
          [verbId]: {
            status: 'mastered',
            correctCount: (existing?.correctCount ?? 0) + 1,
            wrongCount: existing?.wrongCount ?? 0,
            lastStudiedAt: Date.now(),
          },
        },
        wrongVerbIds: prev.wrongVerbIds.filter((id) => id !== verbId),
      };
    });
  }, []);

  const markVerbReview = useCallback((verbId: string) => {
    setState((prev) => {
      const existing = prev.verbProgress[verbId];
      return {
        ...prev,
        verbProgress: {
          ...prev.verbProgress,
          [verbId]: {
            status: 'review',
            correctCount: existing?.correctCount ?? 0,
            wrongCount: (existing?.wrongCount ?? 0) + 1,
            lastStudiedAt: Date.now(),
          },
        },
        wrongVerbIds: [verbId, ...prev.wrongVerbIds.filter((id) => id !== verbId)],
      };
    });
  }, []);

  const recordQuizAnswer = useCallback((verbId: string, isCorrect: boolean, isReviewMode = false) => {
    setState((prev) => {
      const existing = prev.verbProgress[verbId];
      const currentStatus = existing?.status ?? 'unseen';

      let nextStatus: VerbMasteryStatus = currentStatus;
      let nextWrongIds = prev.wrongVerbIds;

      if (isCorrect) {
        if (currentStatus === 'unseen' || isReviewMode) {
          nextStatus = 'mastered';
        }
        if (isReviewMode) {
          nextWrongIds = prev.wrongVerbIds.filter((id) => id !== verbId);
        }
      } else {
        nextStatus = 'review';
        nextWrongIds = [verbId, ...prev.wrongVerbIds.filter((id) => id !== verbId)];
      }

      return {
        ...prev,
        verbProgress: {
          ...prev.verbProgress,
          [verbId]: {
            status: nextStatus,
            correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
            wrongCount: (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
            lastStudiedAt: Date.now(),
          },
        },
        wrongVerbIds: nextWrongIds,
        totalQuizAnswered: prev.totalQuizAnswered + 1,
        totalQuizCorrect: prev.totalQuizCorrect + (isCorrect ? 1 : 0),
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setState(DEFAULT_PROGRESS_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const stats = useMemo(() => {
    const totalCount = PATTERN2_VERBS.length;
    let masteredCount = 0;
    let reviewCount = 0;

    const categoryStats: Record<
      VerbCategory,
      { total: number; mastered: number; review: number; unseen: number; percent: number }
    > = {
      state: { total: 0, mastered: 0, review: 0, unseen: 0, percent: 0 },
      change: { total: 0, mastered: 0, review: 0, unseen: 0, percent: 0 },
      sense: { total: 0, mastered: 0, review: 0, unseen: 0, percent: 0 },
      result: { total: 0, mastered: 0, review: 0, unseen: 0, percent: 0 },
      impression: { total: 0, mastered: 0, review: 0, unseen: 0, percent: 0 },
    };

    for (const verb of PATTERN2_VERBS) {
      const status = state.verbProgress[verb.id]?.status ?? 'unseen';
      categoryStats[verb.category].total += 1;
      if (status === 'mastered') {
        masteredCount += 1;
        categoryStats[verb.category].mastered += 1;
      } else if (status === 'review') {
        reviewCount += 1;
        categoryStats[verb.category].review += 1;
      } else {
        categoryStats[verb.category].unseen += 1;
      }
    }

    for (const cat of VERB_CATEGORY_ORDER) {
      const catStat = categoryStats[cat];
      catStat.percent = catStat.total > 0 ? Math.round((catStat.mastered / catStat.total) * 100) : 0;
    }

    const unseenCount = totalCount - masteredCount - reviewCount;
    const masteryPercent = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;
    const quizAccuracyPercent =
      state.totalQuizAnswered > 0
        ? Math.round((state.totalQuizCorrect / state.totalQuizAnswered) * 100)
        : null;

    return {
      totalCount,
      masteredCount,
      reviewCount,
      unseenCount,
      masteryPercent,
      quizAccuracyPercent,
      categoryStats,
      wrongCount: state.wrongVerbIds.length,
    };
  }, [state.verbProgress, state.totalQuizAnswered, state.totalQuizCorrect, state.wrongVerbIds.length]);

  return {
    state,
    stats,
    getVerbStatus,
    markVerbMastered,
    markVerbReview,
    recordQuizAnswer,
    resetProgress,
  };
}
