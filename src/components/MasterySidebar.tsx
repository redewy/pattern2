import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { VERB_CATEGORY_META, VERB_CATEGORY_ORDER } from '../data/verbs';
import { VerbCategory } from '../types/study';

interface MasterySidebarProps {
  stats: {
    totalCount: number;
    masteredCount: number;
    reviewCount: number;
    unseenCount: number;
    masteryPercent: number;
    quizAccuracyPercent: number | null;
    wrongCount: number;
    categoryStats: Record<
      VerbCategory,
      { total: number; mastered: number; review: number; unseen: number; percent: number }
    >;
  };
  totalQuizAnswered: number;
  onSelectCategoryForStudy: (category: VerbCategory) => void;
  onResetProgress: () => void;
}

export function MasterySidebar({
  stats,
  totalQuizAnswered,
  onSelectCategoryForStudy,
  onResetProgress,
}: MasterySidebarProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <aside className="space-y-6" aria-label="암기율 통계 및 2형식 핵심 요약">
      {/* Overall Mastery Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#64748B]">전체 2형식 암기율</p>
            <p
              className="mt-1 text-3xl font-semibold text-[#0F172A] tabular-nums font-mono"
              aria-live="polite"
            >
              {stats.masteryPercent}%
            </p>
          </div>
          <div className="text-right text-xs text-[#475569] font-mono tabular-nums">
            <span className="font-semibold text-[#059669]">{stats.masteredCount}</span> /{' '}
            {stats.totalCount} 완료
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
          <div
            className="h-full bg-[#1D4ED8] transition-[width] duration-200"
            style={{ width: `${stats.masteryPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-[#F1F5F9] pt-4 text-center">
          <div>
            <p className="font-mono text-base font-semibold text-[#059669] tabular-nums">
              {stats.masteredCount}
            </p>
            <p className="text-xs text-[#64748B]">암기 완료</p>
          </div>
          <div>
            <p className="font-mono text-base font-semibold text-[#DC2626] tabular-nums">
              {stats.wrongCount}
            </p>
            <p className="text-xs text-[#64748B]">오답 대기</p>
          </div>
          <div>
            <p className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
              {stats.quizAccuracyPercent !== null ? `${stats.quizAccuracyPercent}%` : '—'}
            </p>
            <p className="text-xs text-[#64748B]">
              퀴즈 정답률 {totalQuizAnswered > 0 ? `(${totalQuizAnswered})` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Group Breakdown */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-semibold text-[#0F172A]">의미 그룹별 진도</h3>
          <span className="text-xs text-[#64748B]">클릭해 카드 이동</span>
        </div>

        <div className="space-y-3.5">
          {VERB_CATEGORY_ORDER.map((cat) => {
            const catStat = stats.categoryStats[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategoryForStudy(cat)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-baseline justify-between text-xs mb-1.5">
                  <span className="font-medium text-[#334155] group-hover:text-[#1D4ED8] transition-colors">
                    {VERB_CATEGORY_META[cat].label}
                  </span>
                  <span className="font-mono text-[#64748B] tabular-nums">
                    {catStat.mastered}/{catStat.total} ({catStat.percent}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className="h-full bg-[#059669] transition-[width] duration-200"
                    style={{ width: `${catStat.percent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grammar Notebook Rule Cheat Sheet */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
        <h3 className="text-sm font-semibold text-[#0F172A]">2형식 문장 핵심 공식</h3>
        <div className="space-y-2.5 text-xs leading-relaxed text-[#475569]">
          <p>
            <span className="font-mono font-semibold text-[#1D4ED8]">01.</span> 2형식
            동사 뒤 주격 보어(C) 자리에는 주어를 설명하는{' '}
            <span className="font-semibold text-[#0F172A]">형용사</span>가 오며,{' '}
            <span className="font-mono text-[#DC2626]">-ly</span> 부사는 올 수 없습니다.
          </p>
          <p>
            <span className="font-mono font-semibold text-[#1D4ED8]">02.</span>{' '}
            감각동사(look, sound, smell, taste, feel) 뒤에{' '}
            <span className="font-semibold text-[#0F172A]">명사</span>가 올 때는 반드시
            전치사 <span className="font-mono font-semibold text-[#0F172A]">like</span>를
            함께 씁니다.
          </p>
          <p>
            <span className="font-mono font-semibold text-[#1D4ED8]">03.</span> 상태
            유지·변화 동사는 의미 뉘앙스(예: <span className="font-mono">go bad</span>,{' '}
            <span className="font-mono">come true</span>,{' '}
            <span className="font-mono">run dry</span>)와 짝지어 외우면 실전에 강해집니다.
          </p>
        </div>
      </div>

      {/* 2-Step Inline Reset */}
      <div className="px-1">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#DC2626] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>학습 진도 및 오답 기록 초기화</span>
          </button>
        ) : (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 space-y-2.5">
            <p className="text-xs font-medium text-[#991B1B]">
              브라우저에 저장된 암기율과 오답 노트를 모두 초기화할까요?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="min-h-[34px] rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C]"
              >
                초기화 확인
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[34px] rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
