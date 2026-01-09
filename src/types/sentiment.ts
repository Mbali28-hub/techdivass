export type SentimentType = 'positive' | 'negative' | 'neutral';

export interface SentimentResult {
  id: string;
  text: string;
  sentiment: SentimentType;
  confidence: number;
  keywords: string[];
  explanation: string;
  timestamp: Date;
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
