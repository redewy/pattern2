export type VerbCategory = 'state' | 'change' | 'sense' | 'result' | 'impression';

export type StudyMode = 'flashcard' | 'quiz' | 'review' | 'dictionary';

export type VerbMasteryStatus = 'unseen' | 'review' | 'mastered';

export interface SentenceBreakdown {
  subject: string;
  verb: string;
  complement: string;
  tail?: string;
  translation: string;
}

export interface VerbCollocation {
  phrase: string;
  meaning: string;
}

export interface VerbEntry {
  id: string;
  verb: string;
  forms: string;
  phonetic: string;
  category: VerbCategory;
  coreMeaning: string;
  nuance: string;
  formulaNote: string;
  trapPoint: string;
  example: SentenceBreakdown;
  collocations: VerbCollocation[];
}

export interface QuizQuestion {
  id: string;
  verbId: string;
  category: VerbCategory;
  trapType: 'adj_vs_adv' | 'like_plus_noun' | 'collocation';
  promptBefore: string;
  promptAfter: string;
  options: string[];
  correctIndex: number;
  translation: string;
  explanation: string;
}

export interface VerbProgressRecord {
  status: VerbMasteryStatus;
  correctCount: number;
  wrongCount: number;
  lastStudiedAt: number;
}

export interface StudyProgressState {
  verbProgress: Record<string, VerbProgressRecord>;
  wrongVerbIds: string[];
  totalQuizAnswered: number;
  totalQuizCorrect: number;
}
