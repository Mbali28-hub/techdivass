import { useState, useCallback, useMemo } from 'react';
import type { SentimentResult, SentimentStats, AnalysisState, SentimentType, UserReview } from '@/types/sentiment';
import { toast } from '@/hooks/use-toast';

// Configuration for batching and error handling
const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 100;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

// Custom error types for better error handling
class AnalysisError extends Error {
  constructor(
    message: string,
    public readonly code: 'VALIDATION' | 'API' | 'NETWORK' | 'TIMEOUT' | 'UNKNOWN',
    public readonly retryable: boolean = false
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

// Input validation
function validateInput(text: string): { valid: boolean; error?: string } {
  if (!text || typeof text !== 'string') {
    return { valid: false, error: 'Invalid input: text must be a non-empty string' };
  }
  
  const trimmed = text.trim();
  
  if (trimmed.length < 3) {
    return { valid: false, error: 'Text too short: minimum 3 characters required' };
  }
  
  if (trimmed.length > 10000) {
    return { valid: false, error: 'Text too long: maximum 10,000 characters allowed' };
  }
  
  // Check for potentially malicious content
  if (/<script|javascript:/i.test(trimmed)) {
    return { valid: false, error: 'Invalid content detected' };
  }
  
  // Check for numbers-only input
  if (/^[\d\s.,\-+]+$/.test(trimmed)) {
    return { valid: false, error: "Can't process this prompt, try again" };
  }
  
  // Check for gibberish - text with very few vowels relative to consonants
  // or random character sequences without real words
  const letters = trimmed.replace(/[^a-zA-Z]/g, '').toLowerCase();
  if (letters.length > 0) {
    const vowels = (letters.match(/[aeiou]/g) || []).length;
    const vowelRatio = vowels / letters.length;
    
    // Normal English text has ~38-40% vowels, gibberish typically has much less
    if (vowelRatio < 0.15 && letters.length >= 5) {
      return { valid: false, error: "Can't process this prompt, try again" };
    }
    
    // Check for repeating character patterns (like "asdfasdf" or "qwerty")
    if (/(.)\1{4,}/.test(trimmed) || /(.{2,})\1{3,}/.test(trimmed)) {
      return { valid: false, error: "Can't process this prompt, try again" };
    }
  }
  
  // Check if input has no letters at all (just symbols/punctuation)
  if (!/[a-zA-Z]/.test(trimmed)) {
    return { valid: false, error: "Can't process this prompt, try again" };
  }
  
  return { valid: true };
}

// Mock sentiment analysis for demo purposes
// In production, this would call an AI API via edge function
function analyzeSentimentMock(text: string): Omit<SentimentResult, 'id' | 'timestamp'> {
  // Validate input first
  const validation = validateInput(text);
  if (!validation.valid) {
    throw new AnalysisError(validation.error!, 'VALIDATION', false);
  }
  
  const lowerText = text.toLowerCase();
  
  // Enhanced keyword-based analysis for demo
  const positiveWords = ['amazing', 'great', 'excellent', 'love', 'wonderful', 'fantastic', 'best', 'happy', 'perfect', 'good', 'awesome', 'brilliant', 'outstanding', 'superb', 'delighted', 'satisfied', 'recommend'];
  const negativeWords = ['terrible', 'awful', 'bad', 'hate', 'horrible', 'worst', 'disappointing', 'poor', 'unhappy', 'angry', 'frustrated', 'never', 'refund', 'broken', 'useless', 'waste', 'avoid'];
  
  const positiveMatches = positiveWords.filter(w => lowerText.includes(w));
  const negativeMatches = negativeWords.filter(w => lowerText.includes(w));
  
  const positiveCount = positiveMatches.length;
  const negativeCount = negativeMatches.length;
  
  let sentiment: SentimentType;
  let confidence: number;
  
  if (positiveCount > negativeCount) {
    sentiment = 'positive';
    confidence = Math.min(0.95, 0.55 + positiveCount * 0.08 + (positiveCount - negativeCount) * 0.05);
  } else if (negativeCount > positiveCount) {
    sentiment = 'negative';
    confidence = Math.min(0.95, 0.55 + negativeCount * 0.08 + (negativeCount - positiveCount) * 0.05);
  } else if (positiveCount > 0 && negativeCount > 0) {
    sentiment = 'neutral';
    confidence = 0.6;
  } else {
    sentiment = 'neutral';
    confidence = 0.65;
  }
  
  // Extract keywords
  const words = text.split(/\s+/).filter(w => w.length > 3);
  const keywords = [...new Set([
    ...positiveMatches,
    ...negativeMatches,
    ...words.filter(w => !['that', 'this', 'with', 'from', 'have', 'been', 'were', 'they', 'their', 'would', 'could', 'should'].includes(w.toLowerCase())).slice(0, 3)
  ])].slice(0, 5);
  
  // Generate explanation
  const explanations: Record<SentimentType, string[]> = {
    positive: [
      `The text contains positive language (${positiveMatches.slice(0, 2).join(', ')}) indicating satisfaction.`,
      'Positive sentiment detected due to affirmative expressions and favorable tone.',
      'The overall message conveys approval, satisfaction, and positive experience.',
    ],
    negative: [
      `The text contains critical language (${negativeMatches.slice(0, 2).join(', ')}) suggesting dissatisfaction.`,
      'Negative sentiment identified through unfavorable expressions and critical tone.',
      'The message expresses disappointment, frustration, or negative experience.',
    ],
    neutral: [
      'The text presents information without strong emotional indicators.',
      'Balanced language detected with mixed or no clear positive/negative signals.',
      'The message appears factual, objective, or contains balanced sentiment.',
    ],
  };
  
  const explanation = explanations[sentiment][Math.floor(Math.random() * explanations[sentiment].length)];
  
  return { text, sentiment, confidence, keywords, explanation };
}

// Simulated API call with retry logic
async function analyzeWithRetry(
  text: string, 
  retries = MAX_RETRIES
): Promise<Omit<SentimentResult, 'id' | 'timestamp'>> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
      
      // Simulate random API failures for demo (5% chance)
      if (Math.random() < 0.05 && attempt < retries) {
        throw new AnalysisError('API temporarily unavailable', 'API', true);
      }
      
      return analyzeSentimentMock(text);
    } catch (error) {
      if (error instanceof AnalysisError) {
        if (!error.retryable || attempt === retries) {
          throw error;
        }
        // Wait before retry with exponential backoff
        await new Promise(resolve => 
          setTimeout(resolve, RETRY_DELAY_MS * Math.pow(2, attempt - 1))
        );
      } else {
        throw new AnalysisError(
          error instanceof Error ? error.message : 'Unknown error occurred',
          'UNKNOWN',
          false
        );
      }
    }
  }
  
  throw new AnalysisError('Max retries exceeded', 'API', false);
}

// Process texts in batches for efficiency
async function processBatch(
  texts: string[],
  onProgress?: (processed: number, total: number) => void
): Promise<{ results: SentimentResult[]; errors: Array<{ text: string; error: string }> }> {
  const results: SentimentResult[] = [];
  const errors: Array<{ text: string; error: string }> = [];
  
  const batches: string[][] = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    batches.push(texts.slice(i, i + BATCH_SIZE));
  }
  
  let processed = 0;
  
  for (const batch of batches) {
    const batchPromises = batch.map(async (text) => {
      try {
        const analysis = await analyzeWithRetry(text);
        return {
          success: true as const,
          result: {
            id: crypto.randomUUID(),
            timestamp: new Date(),
            ...analysis,
          },
        };
      } catch (error) {
        return {
          success: false as const,
          text,
          error: error instanceof Error ? error.message : 'Analysis failed',
        };
      }
    });
    
    const batchResults = await Promise.all(batchPromises);
    
    for (const result of batchResults) {
      if (result.success) {
        results.push(result.result);
      } else {
        errors.push({ text: result.text, error: result.error });
      }
      processed++;
      onProgress?.(processed, texts.length);
    }
    
    // Small delay between batches to prevent overwhelming
    if (batches.indexOf(batch) < batches.length - 1) {
      await new Promise(resolve => setTimeout(resolve, BATCH_DELAY_MS));
    }
  }
  
  return { results, errors };
}

export function useSentimentAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    results: [],
    isAnalyzing: false,
    error: null,
  });
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const analyzeTexts = useCallback(async (texts: string[]) => {
    // Validate input array
    if (!Array.isArray(texts) || texts.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please provide at least one text to analyze.',
        variant: 'destructive',
      });
      return;
    }
    
    // Filter and validate texts
    const validTexts = texts.filter(t => {
      const validation = validateInput(t);
      return validation.valid;
    });
    
    if (validTexts.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'No valid texts found. Each text must be 3-10,000 characters.',
        variant: 'destructive',
      });
      return;
    }
    
    const skipped = texts.length - validTexts.length;
    if (skipped > 0) {
      toast({
        title: 'Notice',
        description: `${skipped} text(s) were skipped due to validation issues.`,
      });
    }
    
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    setProgress({ current: 0, total: validTexts.length });
    
    try {
      const { results: newResults, errors } = await processBatch(
        validTexts,
        (current, total) => setProgress({ current, total })
      );
      
      setState(prev => ({
        ...prev,
        results: [...newResults, ...prev.results],
        isAnalyzing: false,
        error: errors.length > 0 ? `${errors.length} text(s) failed to analyze` : null,
      }));
      
      if (newResults.length > 0) {
        toast({
          title: 'Analysis Complete',
          description: `Successfully analyzed ${newResults.length} text${newResults.length > 1 ? 's' : ''}.${
            errors.length > 0 ? ` (${errors.length} failed)` : ''
          }`,
        });
      }
      
      if (errors.length > 0 && newResults.length === 0) {
        toast({
          title: 'Analysis Failed',
          description: `All ${errors.length} text(s) failed to analyze. Please try again.`,
          variant: 'destructive',
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Analysis failed unexpectedly';
      setState(prev => ({ ...prev, isAnalyzing: false, error: message }));
      toast({
        title: 'Analysis Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setProgress({ current: 0, total: 0 });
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
    if (results.length === 0) {
      toast({
        title: 'Export Error',
        description: 'No results to export.',
        variant: 'destructive',
      });
      return;
    }
    
    let content: string;
    let filename: string;
    let type: string;
    
    try {
      if (format === 'csv') {
        const headers = 'Text,Sentiment,Confidence,Keywords,Explanation,Timestamp\n';
        const rows = results.map(r => 
          `"${r.text.replace(/"/g, '""')}","${r.sentiment}",${(r.confidence * 100).toFixed(1)}%,"${r.keywords.join('; ')}","${r.explanation.replace(/"/g, '""')}","${r.timestamp.toISOString()}"`
        ).join('\n');
        content = headers + rows;
        filename = `sentiment-analysis-${new Date().toISOString().split('T')[0]}.csv`;
        type = 'text/csv';
      } else {
        content = JSON.stringify({
          exportDate: new Date().toISOString(),
          totalResults: results.length,
          summary: stats,
          results: results.map(r => ({
            ...r,
            confidence: `${(r.confidence * 100).toFixed(1)}%`,
          })),
        }, null, 2);
        filename = `sentiment-analysis-${new Date().toISOString().split('T')[0]}.json`;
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
    } catch (error) {
      toast({
        title: 'Export Error',
        description: 'Failed to export results. Please try again.',
        variant: 'destructive',
      });
    }
  }, [state.results, stats]);

  const clearResults = useCallback(() => {
    setState({ results: [], isAnalyzing: false, error: null });
    toast({
      title: 'Cleared',
      description: 'All analysis results have been cleared.',
    });
  }, []);

  const addReview = useCallback((resultId: string, review: Omit<UserReview, 'timestamp'>) => {
    setState(prev => ({
      ...prev,
      results: prev.results.map(r => 
        r.id === resultId 
          ? { ...r, userReview: { ...review, timestamp: new Date() } }
          : r
      ),
    }));
    toast({
      title: 'Review Added',
      description: `Your ${review.rating}-star review has been saved.`,
    });
  }, []);

  return {
    ...state,
    stats,
    progress,
    analyzeTexts,
    exportResults,
    clearResults,
    addReview,
  };
}
