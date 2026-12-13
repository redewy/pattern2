import { StudyMode } from '../types/study';

interface TopBarProps {
  activeMode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
  wrongCount: number;
  onStartQuickReview: () => void;
}

const NAV_ITEMS: Array<{ mode: StudyMode; label: string }> = [
  { mode: 'flashcard', label: '플래시카드' },
  { mode: 'quiz', label: '함정 퀴즈' },
  { mode: 'review', label: '오답 노트' },
  { mode: 'dictionary', label: '동사 사전' },
];

export function TopBar({
  activeMode,
  onChangeMode,
  wrongCount,
  onStartQuickReview,
}: TopBarProps) {
  return (
    <header className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeMode('flashcard')}
          className="text-left text-xl font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          2형식 동사 노트
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="학습 메뉴"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => onChangeMode(item.mode)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'font-semibold text-[#1D4ED8]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <span>{item.label}</span>
                {item.mode === 'review' && wrongCount > 0 && (
                  <span className="ml-1 font-mono text-xs text-[#DC2626] tabular-nums">
                    ({wrongCount})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-4 h-0.5 bg-[#1D4ED8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartQuickReview}
            className="min-h-[40px] rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E40AF] cursor-pointer"
          >
            {wrongCount > 0 ? `오답 집중 복습 (${wrongCount})` : '함정 퀴즈 도전'}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        className="flex md:hidden items-center justify-around border-t border-[#E2E8F0] px-2 py-1.5 text-xs font-medium"
        aria-label="모바일 학습 메뉴"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeMode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => onChangeMode(item.mode)}
              className={`min-h-[38px] rounded-md px-2.5 py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#EFF6FF] font-semibold text-[#1D4ED8]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
              {item.mode === 'review' && wrongCount > 0 && (
                <span className="ml-1 font-mono text-[11px] text-[#DC2626] tabular-nums">
                  {wrongCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
