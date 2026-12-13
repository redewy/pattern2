import { useMemo, useState } from 'react';
import { AlertCircle, Check, Search } from 'lucide-react';
import { PATTERN2_VERBS, VERB_CATEGORY_META, VERB_CATEGORY_ORDER } from '../data/verbs';
import { VerbCategory, VerbMasteryStatus } from '../types/study';

interface VerbDictionaryProps {
  getVerbStatus: (verbId: string) => VerbMasteryStatus;
  onMarkMastered: (verbId: string) => void;
  onMarkReview: (verbId: string) => void;
}

export function VerbDictionary({
  getVerbStatus,
  onMarkMastered,
  onMarkReview,
}: VerbDictionaryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<VerbCategory | 'all'>('all');

  const filteredVerbs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PATTERN2_VERBS.filter((verb) => {
      if (categoryFilter !== 'all' && verb.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        verb.verb.toLowerCase().includes(q) ||
        verb.coreMeaning.toLowerCase().includes(q) ||
        verb.collocations.some(
          (c) =>
            c.phrase.toLowerCase().includes(q) || c.meaning.toLowerCase().includes(q)
        )
      );
    });
  }, [searchQuery, categoryFilter]);

  return (
    <section className="space-y-6" aria-label="2형식 동사 전체 사전">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            5개 의미 그룹 · 기초 필수 22개 동사 한눈에 비교하기
          </p>
          <h2
            className="mt-1 text-2xl sm:text-3xl font-semibold text-[#0F172A]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            2형식 동사 사전
          </h2>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="동사, 뜻, 짝꿍 표현 검색..."
            aria-label="동사 검색"
            className="min-h-[40px] w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div
        className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
        role="tablist"
        aria-label="사전 의미 그룹 필터"
      >
        <button
          type="button"
          role="tab"
          aria-selected={categoryFilter === 'all'}
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            categoryFilter === 'all'
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          전체 <span className="font-mono tabular-nums text-[#64748B]">22</span>
        </button>
        {VERB_CATEGORY_ORDER.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={categoryFilter === cat}
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              categoryFilter === cat
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {VERB_CATEGORY_META[cat].label}
          </button>
        ))}
      </div>

      {/* Verb List */}
      {filteredVerbs.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          검색어와 일치하는 동사가 없습니다.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
          {filteredVerbs.map((verb) => {
            const status = getVerbStatus(verb.id);
            return (
              <div
                key={verb.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3
                      className="text-xl font-semibold text-[#0F172A]"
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
                    <span>
                      짝꿍:{' '}
                      <span className="text-[#334155]">
                        {verb.collocations.map((c) => c.phrase).join(', ')}
                      </span>
                    </span>
                  </div>

                  <p className="text-sm text-[#475569]">
                    예) {verb.example.subject}{' '}
                    <span className="font-semibold text-[#0F172A]">{verb.example.verb}</span>{' '}
                    <span className="font-semibold text-[#059669]">
                      {verb.example.complement}
                    </span>{' '}
                    {verb.example.tail}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMarkReview(verb.id)}
                    className={`min-h-[36px] inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      status === 'review'
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>복습 표시</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onMarkMastered(verb.id)}
                    className={`min-h-[36px] inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      status === 'mastered'
                        ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>암기 완료</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
