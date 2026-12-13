import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { PATTERN2_VERBS, VERB_CATEGORY_META, VERB_CATEGORY_ORDER } from '../data/verbs';
import { QuizQuestion, VerbCategory } from '../types/study';

interface TrapQuizStageProps {
  wrongVerbIds: string[];
  initialReviewMode?: boolean;
  onConsumeInitialReviewMode?: () => void;
  onRecordAnswer: (verbId: string, isCorrect: boolean, isReviewMode: boolean) => void;
  onGoToReview: () => void;
}

type QuizScope = 'all' | 'wrong_only' | VerbCategory;

const TRAP_TYPE_LABELS: Record<QuizQuestion['trapType'], string> = {
  adj_vs_adv: '형용사 vs 부사 함정',
  like_plus_noun: '감각동사 + like 명사',
  collocation: '핵심 보어 관용 표현',
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestionDeck(scope: QuizScope, wrongVerbIds: string[]): QuizQuestion[] {
  if (scope === 'wrong_only') {
    const wrongSet = new Set(wrongVerbIds);
    const pool = QUIZ_QUESTIONS.filter((q) => wrongSet.has(q.verbId));
    return shuffleArray(pool).slice(0, 12);
  }
  if (scope === 'all') {
    return shuffleArray(QUIZ_QUESTIONS).slice(0, 10);
  }
  const pool = QUIZ_QUESTIONS.filter((q) => q.category === scope);
  return shuffleArray(pool);
}

export function TrapQuizStage({
  wrongVerbIds,
  initialReviewMode = false,
  onConsumeInitialReviewMode,
  onRecordAnswer,
  onGoToReview,
}: TrapQuizStageProps) {
  const [scope, setScope] = useState<QuizScope>(
    initialReviewMode && wrongVerbIds.length > 0 ? 'wrong_only' : 'all'
  );
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    buildQuestionDeck(
      initialReviewMode && wrongVerbIds.length > 0 ? 'wrong_only' : 'all',
      wrongVerbIds
    )
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionResults, setSessionResults] = useState<
    Array<{ questionId: string; verbId: string; isCorrect: boolean }>
  >([]);
  const [isFinished, setIsFinished] = useState(false);

  const verbLookup = useMemo(() => {
    return new Map(PATTERN2_VERBS.map((v) => [v.id, v]));
  }, []);

  const startNewSession = useCallback(
    (nextScope: QuizScope) => {
      setScope(nextScope);
      setQuestions(buildQuestionDeck(nextScope, wrongVerbIds));
      setCurrentIndex(0);
      setSelectedOption(null);
      setSessionResults([]);
      setIsFinished(false);
    },
    [wrongVerbIds]
  );

  useEffect(() => {
    if (initialReviewMode) {
      if (wrongVerbIds.length > 0) {
        startNewSession('wrong_only');
      }
      onConsumeInitialReviewMode?.();
    }
  }, [initialReviewMode, wrongVerbIds.length, startNewSession, onConsumeInitialReviewMode]);

  const currentQuestion = questions[currentIndex] ?? null;

  const handleSelectOption = useCallback(
    (idx: number) => {
      if (!currentQuestion || selectedOption !== null) return;
      setSelectedOption(idx);
      const isCorrect = idx === currentQuestion.correctIndex;
      onRecordAnswer(currentQuestion.verbId, isCorrect, scope === 'wrong_only');
      setSessionResults((prev) => [
        ...prev,
        { questionId: currentQuestion.id, verbId: currentQuestion.verbId, isCorrect },
      ]);
    },
    [currentQuestion, selectedOption, onRecordAnswer, scope]
  );

  const handleNextQuestion = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  }, [currentIndex, questions.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !currentQuestion) return;
      if (e.key === '1' && currentQuestion.options[0] !== undefined) {
        handleSelectOption(0);
      } else if (e.key === '2' && currentQuestion.options[1] !== undefined) {
        handleSelectOption(1);
      } else if (e.key === 'Enter' && selectedOption !== null) {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFinished, currentQuestion, selectedOption, handleSelectOption, handleNextQuestion]);

  const correctSessionCount = sessionResults.filter((r) => r.isCorrect).length;
  const missedVerbIdsInSession = Array.from(
    new Set(sessionResults.filter((r) => !r.isCorrect).map((r) => r.verbId))
  );

  return (
    <section className="space-y-6" aria-label="형용사 보어 함정 퀴즈">
      {/* Scope Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
          role="tablist"
          aria-label="퀴즈 출제 범위"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            onClick={() => startNewSession('all')}
            className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              scope === 'all'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            전체 랜덤 (10문항)
          </button>
          {VERB_CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={scope === cat}
              onClick={() => startNewSession(cat)}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                scope === cat
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {VERB_CATEGORY_META[cat].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={wrongVerbIds.length === 0}
          onClick={() => startNewSession('wrong_only')}
          className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            scope === 'wrong_only'
              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
              : wrongVerbIds.length === 0
              ? 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed'
              : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#DC2626] hover:text-[#B91C1C]'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>오답 집중 퀴즈 ({wrongVerbIds.length})</span>
        </button>
      </div>

      {/* Empty Wrong-Only Guard */}
      {questions.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#059669]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">
            복습할 오답 동사가 아직 없습니다
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B]">
            전체 랜덤 10문항에 도전해 내가 자주 걸리는 부사 함정을 먼저 찾아보세요.
          </p>
          <button
            type="button"
            onClick={() => startNewSession('all')}
            className="mt-5 min-h-[40px] rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            전체 랜덤 퀴즈 시작하기
          </button>
        </div>
      ) : isFinished ? (
        /* Quiz Session Summary */
        <div className="rounded-xl border border-[#CBD5E1] bg-white p-8 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-6">
            <div>
              <p className="text-xs font-medium text-[#64748B]">퀴즈 세션 완료</p>
              <h2
                className="mt-1 text-3xl font-semibold text-[#0F172A]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {questions.length}문항 중 {correctSessionCount}문항 정답
              </h2>
            </div>
            <div className="text-right">
              <span className="font-mono text-3xl font-semibold text-[#1D4ED8] tabular-nums">
                {Math.round((correctSessionCount / questions.length) * 100)}%
              </span>
              <p className="text-xs text-[#64748B]">이번 회차 정답률</p>
            </div>
          </div>

          {missedVerbIdsInSession.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#B91C1C]">
                이번 회차에서 틀린 동사 ({missedVerbIdsInSession.length}개 · 오답 노트에 자동 저장됨)
              </h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {missedVerbIdsInSession.map((verbId) => {
                  const verb = verbLookup.get(verbId);
                  if (!verb) return null;
                  return (
                    <div
                      key={verbId}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className="text-base font-semibold text-[#0F172A]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {verb.verb}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          {VERB_CATEGORY_META[verb.category].label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#334155]">{verb.coreMeaning}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm text-[#065F46] flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
              <span>모든 함정 문항을 한 번에 통과했습니다! 2형식 형용사 보어 감각이 탄탄합니다.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startNewSession(scope)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>새 문항 다시 풀기</span>
            </button>
            {wrongVerbIds.length > 0 && (
              <button
                type="button"
                onClick={onGoToReview}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:border-[#CBD5E1] hover:text-[#0F172A] whitespace-nowrap"
              >
                <span>오답 노트에서 정리하기</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Active Quiz Question */
        currentQuestion && (
          <div className="space-y-5">
            {/* Progress Bar + Unboxed Metadata */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    문항 {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(questions.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{VERB_CATEGORY_META[currentQuestion.category].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{TRAP_TYPE_LABELS[currentQuestion.trapType]}</span>
                </div>
                <span className="font-mono tabular-nums text-[#1D4ED8]">
                  동사: {verbLookup.get(currentQuestion.verbId)?.verb}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#1D4ED8] transition-[width] duration-200"
                  style={{
                    width: `${((currentIndex + (selectedOption !== null ? 1 : 0)) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="notebook-paper rounded-xl border border-[#CBD5E1] p-7 sm:p-9 shadow-xs space-y-7">
              <div>
                <p className="text-xs font-medium text-[#64748B] mb-3">
                  빈칸에 들어갈 가장 적절한 보어 형태를 고르세요
                </p>
                <p
                  className="text-2xl sm:text-[28px] leading-snug font-medium text-[#0F172A]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {currentQuestion.promptBefore}{' '}
                  <span
                    className={`inline-block min-w-[110px] border-b-2 px-2 text-center font-semibold transition-colors ${
                      selectedOption === null
                        ? 'border-[#1D4ED8] text-[#1D4ED8]'
                        : selectedOption === currentQuestion.correctIndex
                        ? 'border-[#059669] text-[#059669]'
                        : 'border-[#DC2626] text-[#DC2626]'
                    }`}
                  >
                    {selectedOption !== null
                      ? currentQuestion.options[currentQuestion.correctIndex]
                      : '______'}
                  </span>{' '}
                  {currentQuestion.promptAfter}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentQuestion.options.map((optionText, idx) => {
                  const isAnswered = selectedOption !== null;
                  const isChosen = selectedOption === idx;
                  const isRightAnswer = idx === currentQuestion.correctIndex;

                  let buttonStyle =
                    'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/60';
                  if (isAnswered) {
                    if (isRightAnswer) {
                      buttonStyle = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                    } else if (isChosen) {
                      buttonStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                    } else {
                      buttonStyle = 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]';
                    }
                  }

                  return (
                    <button
                      key={optionText}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[54px] flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${buttonStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-[#64748B]">
                          {idx === 0 ? '1' : '2'}
                        </span>
                        <span className="text-base font-semibold">{optionText}</span>
                      </div>
                      {isAnswered && isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          정답
                        </span>
                      )}
                      {isAnswered && isChosen && !isRightAnswer && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626]">
                          <AlertCircle className="h-4 w-4" aria-hidden="true" />
                          함정
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Explanation */}
              {selectedOption !== null && (
                <div
                  className={`rounded-lg border p-5 space-y-2 ${
                    selectedOption === currentQuestion.correctIndex
                      ? 'border-[#A7F3D0] bg-[#ECFDF5]/70'
                      : 'border-[#FECACA] bg-[#FEF2F2]/75'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    {selectedOption === currentQuestion.correctIndex ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                        <span className="text-[#065F46]">정답입니다!</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                        <span className="text-[#991B1B]">
                          함정에 걸렸습니다 · 오답 노트에 추가되었습니다
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    해석: {currentQuestion.translation}
                  </p>
                  <p className="text-sm leading-relaxed text-[#334155]">
                    {currentQuestion.explanation}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
                    >
                      <span>
                        {currentIndex + 1 >= questions.length ? '결과 확인하기' : '다음 문항'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </section>
  );
}
