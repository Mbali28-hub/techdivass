import { useState } from 'react';
import { Download, ChevronDown, ChevronUp, Tag, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { SentimentResult, SentimentType } from '@/types/sentiment';

interface ResultsTableProps {
  results: SentimentResult[];
  onExport: (format: 'csv' | 'json') => void;
}

const sentimentConfig: Record<SentimentType, { label: string; className: string }> = {
  positive: {
    label: 'Positive',
    className: 'bg-sentiment-positive-bg text-sentiment-positive border-sentiment-positive/30',
  },
  negative: {
    label: 'Negative',
    className: 'bg-sentiment-negative-bg text-sentiment-negative border-sentiment-negative/30',
  },
  neutral: {
    label: 'Neutral',
    className: 'bg-sentiment-neutral-bg text-sentiment-neutral border-sentiment-neutral/30',
  },
};

export function ResultsTable({ results, onExport }: ResultsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (results.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="w-5 h-5 text-primary" />
            Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-sm">No results yet. Enter some text to analyze.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="w-5 h-5 text-primary" />
            Analysis Results
            <Badge variant="secondary" className="ml-2">{results.length}</Badge>
          </CardTitle>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onExport('csv')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport('json')}>
                Export as JSON
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {results.map((result) => {
            const isExpanded = expandedId === result.id;
            const config = sentimentConfig[result.sentiment];
            
            return (
              <div
                key={result.id}
                className="border border-border/50 rounded-lg overflow-hidden transition-all duration-200 hover:border-border"
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : result.id)}
                  className="w-full p-4 flex items-start gap-4 text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground line-clamp-2 mb-2">
                      {result.text}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`${config.className} border`}>
                        {config.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(result.confidence * 100)}% confidence
                      </span>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-border/50 animate-fade-in">
                    <div className="pt-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                          <Tag className="w-3 h-3" />
                          Key Phrases
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {result.keywords.map((keyword, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="text-xs font-medium text-muted-foreground mb-2">
                          Explanation
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {result.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
