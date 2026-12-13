import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { PATTERN2_VERBS, VERB_CATEGORY_META, VERB_CATEGORY_ORDER } from '../data/verbs';
import { VerbCategory, VerbEntry, VerbMasteryStatus } from '../types/study';

interface FlashcardStageProps {
  selectedCategory: VerbCategory | 'all';
  onSelectCategory: (category: VerbCategory | 'all') => void;
  focusWrongOnly: boolean;
  onToggleFocusWrongOnly: (val: boolean) => void;
  wrongVerbIds: string[];
  getVerbStatus: (verbId: string) => VerbMasteryStatus;
  onMarkMastered: (verbId: string) => void;
  onMarkReview: (verbId: string) => void;
  onGoToQuiz: () => void;
}

const STATUS_DISPLAY: Record<VerbMasteryStatus, { label: string; colorClass: string }> = {
  unseen: { label: '미학습', colorClass: 'text-[#64748B]' },
  review: { label: '복습 필요', colorClass: 'text-[#DC2626]' },
  mastered: { label: '암기 완료', colorClass: 'text-[#059669]' },
};

export function FlashcardStage({
  selectedCategory,
  onSelectCategory,
  focusWrongOnly,
  onToggleFocusWrongOnly,
  wrongVerbIds,
  getVerbStatus,
  onMarkMastered,
  onMarkReview,
  onGoToQuiz,
}: FlashcardStageProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showStructureTags, setShowStructureTags] = useState(true);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  const filteredVerbs = useMemo<VerbEntry[]>(() => {
    let base = PATTERN2_VERBS;
    if (selectedCategory !== 'all') {
      base = base.filter((v) => v.category === selectedCategory);
    }
    if (focusWrongOnly) {
      const wrongSet = new Set(wrongVerbIds);
      base = base.filter((v) => wrongSet.has(v.id));
    }
    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      return [...base].sort(
        (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
      );
    }
    return base;
  }, [selectedCategory, focusWrongOnly, wrongVerbIds, shuffledOrder]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [selectedCategory, focusWrongOnly]);

  useEffect(() => {
    if (cardIndex >= filteredVerbs.length && filteredVerbs.length > 0) {
      setCardIndex(filteredVerbs.length - 1);
      setIsFlipped(false);
    }
  }, [filteredVerbs.length, cardIndex]);

  const currentVerb = filteredVerbs[cardIndex] ?? null;

  const handleNext = useCallback(() => {
    if (filteredVerbs.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % filteredVerbs.length);
  }, [filteredVerbs.length]);

  const handlePrev = useCallback(() => {
    if (filteredVerbs.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + filteredVerbs.length) % filteredVerbs.length);
  }, [filteredVerbs.length]);

  const handleActionMastered = useCallback(() => {
    if (!currentVerb) return;
    onMarkMastered(currentVerb.id);
    if (!focusWrongOnly || filteredVerbs.length > 1) {
      setIsFlipped(false);
      setCardIndex((prev) =>
        filteredVerbs.length <= 1 ? 0 : (prev + 1) % filteredVerbs.length
      );
    }
  }, [currentVerb, onMarkMastered, focusWrongOnly, filteredVerbs.length]);

  const handleActionReview = useCallback(() => {
    if (!currentVerb) return;
    onMarkReview(currentVerb.id);
    setIsFlipped(false);
    if (filteredVerbs.length > 1) {
      setCardIndex((prev) => (prev + 1) % filteredVerbs.length);
    }
  }, [currentVerb, onMarkReview, filteredVerbs.length]);

  const handleShuffle = () => {
    const ids = PATTERN2_VERBS.map((v) => v.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleResetOrder = () => {
    setShuffledOrder(null);
    setCardIndex(0);
    setIsFlipped(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (!currentVerb) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === '1') {
        e.preventDefault();
        handleActionReview();
      } else if (e.key === '2') {
        e.preventDefault();
        handleActionMastered();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentVerb, handleNext, handlePrev, handleActionReview, handleActionMastered]);

  const currentStatus: VerbMasteryStatus = currentVerb
    ? getVerbStatus(currentVerb.id)
    : 'unseen';

  return (
    <section className="space-y-6" aria-label="2형식 동사 플래시카드 학습">
      {/* Category & Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
          role="tablist"
          aria-label="의미 그룹 필터"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'all'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            전체 <span className="font-mono tabular-nums text-[#64748B]">22</span>
          </button>
          {VERB_CATEGORY_ORDER.map((cat) => {
            const count = PATTERN2_VERBS.filter((v) => v.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {VERB_CATEGORY_META[cat].label}{' '}
                <span className="font-mono tabular-nums text-[#64748B]">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFocusWrongOnly(!focusWrongOnly)}
            className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              focusWrongOnly
                ? 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>오답만 보기 ({wrongVerbIds.length})</span>
          </button>

          <button
            type="button"
            onClick={shuffledOrder ? handleResetOrder : handleShuffle}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A]"
            title={shuffledOrder ? '기본 순서로 되돌리기' : '카드 순서 섞기'}
          >
            {shuffledOrder ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>순서 복원</span>
              </>
            ) : (
              <>
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>순서 섞기</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Category Contextual Header */}
      {selectedCategory !== 'all' && (
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3 text-sm">
          <p className="text-[#334155]">
            <span className="font-semibold text-[#0F172A]">
              {VERB_CATEGORY_META[selectedCategory].label}
            </span>
            <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
              ·
            </span>
            <span>{VERB_CATEGORY_META[selectedCategory].description}</span>
          </p>
          <span className="font-mono text-xs text-[#1D4ED8] whitespace-nowrap">
            {VERB_CATEGORY_META[selectedCategory].formulaHint}
          </span>
        </div>
      )}

      {/* Main Flashcard Area */}
      {currentVerb ? (
        <div className="space-y-5">
          {/* Progress & Controls Row */}
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <span className="font-mono font-medium text-[#0F172A] tabular-nums">
                {String(cardIndex + 1).padStart(2, '0')} /{' '}
                {String(filteredVerbs.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{VERB_CATEGORY_META[currentVerb.category].label}</span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1 font-medium ${STATUS_DISPLAY[currentStatus].colorClass}`}>
                {currentStatus === 'mastered' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {currentStatus === 'review' && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                {STATUS_DISPLAY[currentStatus].label}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowStructureTags((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showStructureTags ? 'S·V·C 문장 성분 숨기기' : 'S·V·C 문장 성분 표시'}</span>
            </button>
          </div>

          {/* 3D Flip Card */}
          <div className="perspective-1200">
            <div
              role="button"
              tabIndex={0}
              aria-label={`${currentVerb.verb} 플래시카드 뒤집기`}
              onClick={() => setIsFlipped((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              className={`flashcard-inner preserve-3d relative min-h-[420px] w-full cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Side */}
              <div className="backface-hidden notebook-paper absolute inset-0 flex flex-col justify-between rounded-xl border border-[#CBD5E1] p-8 sm:p-10 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>
                    {VERB_CATEGORY_META[currentVerb.category].englishLabel}
                  </span>
                  <span className="font-mono text-[#475569]">{currentVerb.formulaNote}</span>
                </div>

                <div className="my-auto flex flex-col items-center text-center py-8">
                  <h2
                    className="text-5xl sm:text-6xl font-semibold tracking-tight text-[#0F172A]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentVerb.verb}
                  </h2>
                  <p className="mt-3 font-mono text-sm text-[#64748B]">
                    {currentVerb.phonetic}
                    <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                      ·
                    </span>
                    {currentVerb.forms}
                  </p>

                  <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-sm text-[#334155]">
                    <span className="font-mono text-xs text-[#64748B] mr-2">문형</span>
                    <span className="font-medium text-[#0F172A]">
                      {currentVerb.example.subject}{' '}
                      <span className="font-semibold text-[#1D4ED8] underline decoration-[#93C5FD] underline-offset-4">
                        {currentVerb.example.verb}
                      </span>{' '}
                      <span className="font-mono text-[#64748B]">[ ? ]</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                  <span>뜻과 형용사 보어 짝꿍을 먼저 떠올려 보세요</span>
                  <span className="font-medium text-[#1D4ED8]">
                    카드 클릭 또는 Space로 뒤집기
                  </span>
                </div>
              </div>

              {/* Back Side */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-xl border border-[#CBD5E1] bg-white p-7 sm:p-9 shadow-xs">
                <div className="space-y-5">
                  {/* Top Meaning Row */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-4">
                    <div>
                      <div className="flex items-baseline gap-3">
                        <h3
                          className="text-3xl font-semibold text-[#0F172A]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {currentVerb.verb}
                        </h3>
                        <span className="text-lg font-semibold text-[#1D4ED8]">
                          {currentVerb.coreMeaning}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        {currentVerb.nuance}
                      </p>
                    </div>
                  </div>

                  {/* S + V + C Example Box */}
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-2 text-base sm:text-lg leading-relaxed text-[#0F172A]">
                      <span>
                        {showStructureTags && (
                          <sup className="mr-1 font-mono text-[11px] font-semibold text-[#64748B]">
                            S
                          </sup>
                        )}
                        <span className={showStructureTags ? 'underline decoration-[#CBD5E1] decoration-2 underline-offset-4' : ''}>
                          {currentVerb.example.subject}
                        </span>
                      </span>
                      <span>
                        {showStructureTags && (
                          <sup className="mr-1 font-mono text-[11px] font-semibold text-[#1D4ED8]">
                            V
                          </sup>
                        )}
                        <span className="font-semibold text-[#1D4ED8] underline decoration-[#93C5FD] decoration-2 underline-offset-4">
                          {currentVerb.example.verb}
                        </span>
                      </span>
                      <span>
                        {showStructureTags && (
                          <sup className="mr-1 font-mono text-[11px] font-semibold text-[#059669]">
                            C(형용사)
                          </sup>
                        )}
                        <span className="font-semibold text-[#059669] underline decoration-[#6EE7B7] decoration-2 underline-offset-4">
                          {currentVerb.example.complement}
                        </span>
                      </span>
                      {currentVerb.example.tail && (
                        <span className="text-[#475569]">{currentVerb.example.tail}</span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm text-[#475569]">
                      {currentVerb.example.translation}
                    </p>
                  </div>

                  {/* Collocations & Grammar Trap Note */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-[#E2E8F0] p-4">
                      <h4 className="text-xs font-semibold text-[#64748B] mb-2.5">
                        자주 쓰는 보어 짝꿍
                      </h4>
                      <ul className="space-y-1.5 text-sm">
                        {currentVerb.collocations.map((col) => (
                          <li
                            key={col.phrase}
                            className="flex items-baseline justify-between gap-2"
                          >
                            <span className="font-medium text-[#0F172A]">{col.phrase}</span>
                            <span className="text-xs text-[#64748B] text-right">
                              {col.meaning}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2]/60 p-4">
                      <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] mb-2">
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>부사 함정 주의</span>
                      </h4>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#334155]">
                        {currentVerb.trapPoint}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">
                  <span>앞면으로 돌리려면 카드 클릭</span>
                  <span className="font-mono">1: 다시 보기 · 2: 암기 완료</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Navigation & Mastery Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>이전</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A] whitespace-nowrap"
              >
                <span>다음</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleActionReview}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] whitespace-nowrap"
              >
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <span>다시 보기</span>
              </button>

              <button
                type="button"
                onClick={handleActionMastered}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>암기 완료</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#0F172A]">
            현재 선택한 조건에 해당하는 복습 동사가 없습니다.
          </p>
          <p className="mt-2 text-sm text-[#64748B]">
            오답 노트가 모두 비어 있거나 선택한 그룹의 동사를 모두 암기하셨습니다.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                onToggleFocusWrongOnly(false);
                onSelectCategory('all');
              }}
              className="min-h-[40px] rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:border-[#CBD5E1] hover:text-[#0F172A]"
            >
              전체 22개 카드로 돌아가기
            </button>
            <button
              type="button"
              onClick={onGoToQuiz}
              className="min-h-[40px] rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
            >
              형용사 보어 함정 퀴즈 풀기
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
