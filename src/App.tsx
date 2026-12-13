import { useState } from 'react';
import { FlashcardStage } from './components/FlashcardStage';
import { MasterySidebar } from './components/MasterySidebar';
import { TopBar } from './components/TopBar';
import { TrapQuizStage } from './components/TrapQuizStage';
import { VerbDictionary } from './components/VerbDictionary';
import { WrongAnswerReview } from './components/WrongAnswerReview';
import { useStudyProgress } from './hooks/useStudyProgress';
import { StudyMode, VerbCategory } from './types/study';

export default function App() {
  const [activeMode, setActiveMode] = useState<StudyMode>('flashcard');
  const [selectedCategory, setSelectedCategory] = useState<VerbCategory | 'all'>('all');
  const [focusWrongOnly, setFocusWrongOnly] = useState(false);
  const [startQuizInReviewMode, setStartQuizInReviewMode] = useState(false);

  const {
    state,
    stats,
    getVerbStatus,
    markVerbMastered,
    markVerbReview,
    recordQuizAnswer,
    resetProgress,
  } = useStudyProgress();

  const handleStartQuickReview = () => {
    if (state.wrongVerbIds.length > 0) {
      setActiveMode('review');
    } else {
      setStartQuizInReviewMode(false);
      setActiveMode('quiz');
    }
  };

  const handleStartWrongFlashcards = () => {
    setSelectedCategory('all');
    setFocusWrongOnly(true);
    setActiveMode('flashcard');
  };

  const handleStartWrongQuiz = () => {
    setStartQuizInReviewMode(true);
    setActiveMode('quiz');
  };

  const handleSelectCategoryFromSidebar = (category: VerbCategory) => {
    setSelectedCategory(category);
    setFocusWrongOnly(false);
    setActiveMode('flashcard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeMode={activeMode}
        onChangeMode={(mode) => {
          if (mode !== 'flashcard') {
            setFocusWrongOnly(false);
          }
          setActiveMode(mode);
        }}
        wrongCount={stats.wrongCount}
        onStartQuickReview={handleStartQuickReview}
      />

      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Editorial Intro Strip */}
        <div className="mb-8 flex flex-col gap-2 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              기초 필수 22개 동사 · ~인 채로 있다 5 · ~이 되다 8 · 감각 지각 5 · ~인 것으로 드러나다 2 · ~인 것 같다 2
            </p>
            <h1
              className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              주격 보어를 연결하는 2형식 동사 마스터 노트
            </h1>
          </div>
          <p className="font-mono text-xs text-[#475569]">
            S + V(2형식) + 형용사(C) · 자동 저장됨
          </p>
        </div>

        {/* Two-Zone Sandbox Layout: 65% Interactive Stage / 35% Mastery Deck */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            {activeMode === 'flashcard' && (
              <FlashcardStage
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                focusWrongOnly={focusWrongOnly}
                onToggleFocusWrongOnly={setFocusWrongOnly}
                wrongVerbIds={state.wrongVerbIds}
                getVerbStatus={getVerbStatus}
                onMarkMastered={markVerbMastered}
                onMarkReview={markVerbReview}
                onGoToQuiz={() => setActiveMode('quiz')}
              />
            )}

            {activeMode === 'quiz' && (
              <TrapQuizStage
                wrongVerbIds={state.wrongVerbIds}
                initialReviewMode={startQuizInReviewMode}
                onConsumeInitialReviewMode={() => setStartQuizInReviewMode(false)}
                onRecordAnswer={recordQuizAnswer}
                onGoToReview={() => setActiveMode('review')}
              />
            )}

            {activeMode === 'review' && (
              <WrongAnswerReview
                wrongVerbIds={state.wrongVerbIds}
                verbProgress={state.verbProgress}
                onMarkMastered={markVerbMastered}
                onStartWrongFlashcards={handleStartWrongFlashcards}
                onStartWrongQuiz={handleStartWrongQuiz}
                onGoToFullQuiz={() => {
                  setStartQuizInReviewMode(false);
                  setActiveMode('quiz');
                }}
              />
            )}

            {activeMode === 'dictionary' && (
              <VerbDictionary
                getVerbStatus={getVerbStatus}
                onMarkMastered={markVerbMastered}
                onMarkReview={markVerbReview}
              />
            )}
          </div>

          <div className="lg:col-span-4">
            <MasterySidebar
              stats={stats}
              totalQuizAnswered={state.totalQuizAnswered}
              onSelectCategoryForStudy={handleSelectCategoryFromSidebar}
              onResetProgress={resetProgress}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
