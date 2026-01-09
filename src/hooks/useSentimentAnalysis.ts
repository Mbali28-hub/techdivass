import { useState, useCallback, useMemo } from 'react';
import type { SentimentResult, SentimentStats, AnalysisState, SentimentType } from '@/types/sentiment';
import { toast } from '@/hooks/use-toast';

// Mock sentiment analysis for demo purposes
// In production, this would call an AI API via edge function
function analyzeSentimentMock(text: string): Omit<SentimentResult, 'id' | 'timestamp'> {
  const lowerText = text.toLowerCase();
  
  // Simple keyword-based analysis for demo
  const positiveWords = ['amazing', 'great', 'excellent', 'love', 'wonderful', 'fantastic', 'best', 'happy', 'perfect', 'good', 'awesome', 'brilliant'];
  const negativeWords = ['terrible', 'awful', 'bad', 'hate', 'horrible', 'worst', 'disappointing', 'poor', 'unhappy', 'angry', 'frustrated', 'never'];
  
  const positiveCount = positiveWords.filter(w => lowerText.includes(w)).length;
  const negativeCount = negativeWords.filter(w => lowerText.includes(w)).length;
  
  let sentiment: SentimentType;
  let confidence: number;
  
  if (positiveCount > negativeCount) {
    sentiment = 'positive';
    confidence = Math.min(0.95, 0.6 + positiveCount * 0.1);
  } else if (negativeCount > positiveCount) {
    sentiment = 'negative';
    confidence = Math.min(0.95, 0.6 + negativeCount * 0.1);
  } else {
    sentiment = 'neutral';
    confidence = 0.7;
  }
  
  // Extract keywords
  const words = text.split(/\s+/).filter(w => w.length > 3);
  const keywords = [...new Set([
    ...positiveWords.filter(w => lowerText.includes(w)),
    ...negativeWords.filter(w => lowerText.includes(w)),
    ...words.slice(0, 3)
  ])].slice(0, 5);
  
  // Generate explanation
  const explanations: Record<SentimentType, string[]> = {
    positive: [
      'The text contains positive language and expresses satisfaction.',
      'Positive sentiment detected due to affirmative expressions and favorable tone.',
      'The overall message conveys approval and contentment.',
    ],
    negative: [
      'The text contains critical language suggesting dissatisfaction.',
      'Negative sentiment identified through unfavorable expressions.',
      'The message expresses disappointment or frustration.',
    ],
    neutral: [
      'The text presents information without strong emotional indicators.',
      'Balanced language detected without clear positive or negative bias.',
      'The message appears factual or objective in nature.',
    ],
  };
  
  const explanation = explanations[sentiment][Math.floor(Math.random() * explanations[sentiment].length)];
  
  return { text, sentiment, confidence, keywords, explanation };
}

export function useSentimentAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    results: [],
    isAnalyzing: false,
    error: null,
  });

  const analyzeTexts = useCallback(async (texts: string[]) => {
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newResults: SentimentResult[] = texts.map(text => ({
        id: crypto.randomUUID(),
        timestamp: new Date(),
        ...analyzeSentimentMock(text),
      }));
      
      setState(prev => ({
        ...prev,
        results: [...newResults, ...prev.results],
        isAnalyzing: false,
      }));
      
      toast({
        title: 'Analysis Complete',
        description: `Successfully analyzed ${texts.length} text${texts.length > 1 ? 's' : ''}.`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Analysis failed';
      setState(prev => ({ ...prev, isAnalyzing: false, error: message }));
      toast({
        title: 'Analysis Failed',
        description: message,
        variant: 'destructive',
      });
    }
  }, []);

  const stats = useMemo<SentimentStats>(() => {
    const { results } = state;
    const positive = results.filter(r => r.sentiment === 'positive').length;
    const negative = results.filter(r => r.sentiment === 'negative').length;
    const neutral = results.filter(r => r.sentiment === 'neutral').length;
    const total = results.length;
    const averageConfidence = total > 0 
      ? results.reduce((sum, r) => sum + r.confidence, 0) / total 
      : 0;
    
    return { positive, negative, neutral, total, averageConfidence };
  }, [state.results]);

  const exportResults = useCallback((format: 'csv' | 'json') => {
    const { results } = state;
    if (results.length === 0) return;
    
    let content: string;
    let filename: string;
    let type: string;
    
    if (format === 'csv') {
      const headers = 'Text,Sentiment,Confidence,Keywords,Explanation\n';
      const rows = results.map(r => 
        `"${r.text.replace(/"/g, '""')}","${r.sentiment}",${r.confidence},"${r.keywords.join('; ')}","${r.explanation.replace(/"/g, '""')}"`
      ).join('\n');
      content = headers + rows;
      filename = 'sentiment-analysis.csv';
      type = 'text/csv';
    } else {
      content = JSON.stringify(results, null, 2);
      filename = 'sentiment-analysis.json';
      type = 'application/json';
    }
    
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Export Complete',
      description: `Results exported as ${format.toUpperCase()}.`,
    });
  }, [state.results]);

  const clearResults = useCallback(() => {
    setState({ results: [], isAnalyzing: false, error: null });
  }, []);

  return {
    ...state,
    stats,
    analyzeTexts,
    exportResults,
    clearResults,
  };
}
