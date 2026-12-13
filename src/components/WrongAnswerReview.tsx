import { useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { PATTERN2_VERBS, VERB_CATEGORY_META } from '../data/verbs';
import { VerbProgressRecord } from '../types/study';

interface WrongAnswerReviewProps {
  wrongVerbIds: string[];
  verbProgress: Record<string, VerbProgressRecord>;
  onMarkMastered: (verbId: string) => void;
  onStartWrongFlashcards: () => void;
  onStartWrongQuiz: () => void;
  onGoToFullQuiz: () => void;
}

export function WrongAnswerReview({
  wrongVerbIds,
  verbProgress,
  onMarkMastered,
  onStartWrongFlashcards,
  onStartWrongQuiz,
  onGoToFullQuiz,
}: WrongAnswerReviewProps) {
  const wrongVerbs = useMemo(() => {
    const map = new Map(PATTERN2_VERBS.map((v) => [v.id, v]));
    return wrongVerbIds
      .map((id) => map.get(id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [wrongVerbIds]);

  return (
    <section className="space-y-6" aria-label="오답 노트 집중 복습">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            틀렸거나 다시 보기로 표시한 동사 모음
          </p>
          <h2
            className="mt-1 text-2xl sm:text-3xl font-semibold text-[#0F172A]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            오답 노트 ·{' '}
            <span className="font-mono tabular-nums text-[#DC2626]">
              {wrongVerbs.length}개
            </span>
          </h2>
        </div>

        {wrongVerbs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onStartWrongFlashcards}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>오답만 플래시카드</span>
            </button>
            <button
              type="button"
              onClick={onStartWrongQuiz}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>오답 집중 퀴즈 풀기</span>
            </button>
          </div>
        )}
      </div>

      {wrongVerbs.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-[#059669]" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">
            현재 오답 노트가 깨끗합니다
          </h3>
          <p className="mt-1.5 text-sm text-[#64748B]">
            플래시카드에서 헷갈리는 동사를 &lsquo;다시 보기&rsquo;로 남기거나, 함정 퀴즈에서 틀린 동사가 이곳에 자동으로 모입니다.
          </p>
          <button
            type="button"
            onClick={onGoToFullQuiz}
            className="mt-6 min-h-[44px] rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            함정 퀴즈로 실력 점검하기
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {wrongVerbs.map((verb) => {
            const record = verbProgress[verb.id];
            const wrongCount = record?.wrongCount ?? 1;
            return (
              <article
                key={verb.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 transition-colors hover:border-[#CBD5E1]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3
                        className="text-2xl font-semibold text-[#0F172A]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {verb.verb}
                      </h3>
                      <span className="text-sm font-semibold text-[#1D4ED8]">
                        {verb.coreMeaning}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                      <span>{VERB_CATEGORY_META[verb.category].label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{verb.forms}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#DC2626] tabular-nums">
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        누적 오답/복습 {wrongCount}회
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMarkMastered(verb.id)}
                    className="min-h-[40px] self-start inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] whitespace-nowrap shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>암기 완료 처리</span>
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#64748B]">대표 S + V + C 예문</p>
                    <p className="text-sm text-[#0F172A]">
                      {verb.example.subject}{' '}
                      <span className="font-semibold text-[#1D4ED8]">
                        {verb.example.verb}
                      </span>{' '}
                      <span className="font-semibold text-[#059669]">
                        {verb.example.complement}
                      </span>{' '}
                      {verb.example.tail}
                    </p>
                    <p className="text-xs text-[#64748B]">{verb.example.translation}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#B91C1C]">함정 주의 포인트</p>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#334155]">
                      {verb.trapPoint}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
