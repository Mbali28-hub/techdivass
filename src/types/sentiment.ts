export type SentimentType = 'positive' | 'negative' | 'neutral';

export interface UserReview {
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  timestamp: Date;
}

export interface SentimentResult {
  id: string;
  text: string;
  sentiment: SentimentType;
  confidence: number;
  keywords: string[];
  explanation: string;
  timestamp: Date;
  userReview?: UserReview;
}

export interface SentimentStats {
  positive: number;
  negative: number;
  neutral: number;
  total: number;
  averageConfidence: number;
}

export interface AnalysisState {
  results: SentimentResult[];
  isAnalyzing: boolean;
  error: string | null;
}
