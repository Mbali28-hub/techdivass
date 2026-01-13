import { useState } from 'react';
import { Download, ChevronDown, ChevronUp, Tag, MessageSquare, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { SentimentResult, SentimentType, UserReview } from '@/types/sentiment';

interface ResultsTableProps {
  results: SentimentResult[];
  onExport: (format: 'csv' | 'json') => void;
  onReview: (resultId: string, review: Omit<UserReview, 'timestamp'>) => void;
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

export function ResultsTable({ results, onExport, onReview }: ResultsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [reviewComment, setReviewComment] = useState('');

  const handleSubmitReview = (resultId: string) => {
    onReview(resultId, { rating: reviewRating, comment: reviewComment || undefined });
    setReviewingId(null);
    setReviewRating(5);
    setReviewComment('');
  };

  if (results.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader className="py-2 sm:py-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-muted/50 flex items-center justify-center mb-3">
            <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm">No results yet. Enter some text to analyze.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="py-2 sm:py-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Analysis Results
            <Badge variant="secondary" className="ml-1 sm:ml-2 text-xs">{results.length}</Badge>
          </CardTitle>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-7 sm:h-8 text-xs sm:text-sm">
                <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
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
      <CardContent className="py-2">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[40%]">Text</TableHead>
                <TableHead>Sentiment</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Review</TableHead>
                <TableHead className="w-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => {
                const isExpanded = expandedId === result.id;
                const isReviewing = reviewingId === result.id;
                const config = sentimentConfig[result.sentiment];
                
                return (
                  <>
                    <TableRow key={result.id} className="cursor-pointer hover:bg-muted/30">
                      <TableCell 
                        className="font-medium max-w-xs"
                        onClick={() => setExpandedId(isExpanded ? null : result.id)}
                      >
                        <p className="line-clamp-2 text-sm">{result.text}</p>
                      </TableCell>
                      <TableCell onClick={() => setExpandedId(isExpanded ? null : result.id)}>
                        <Badge className={`${config.className} border`}>
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell onClick={() => setExpandedId(isExpanded ? null : result.id)}>
                        <span className="text-sm font-medium">
                          {Math.round(result.confidence * 100)}%
                        </span>
                      </TableCell>
                      <TableCell>
                        {result.userReview ? (
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= result.userReview!.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            ))}
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setReviewingId(result.id)}
                          >
                            Add Review
                          </Button>
                        )}
                      </TableCell>
                      <TableCell onClick={() => setExpandedId(isExpanded ? null : result.id)}>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </TableCell>
                    </TableRow>
                    
                    {(isExpanded || isReviewing) && (
                      <TableRow key={`${result.id}-expanded`}>
                        <TableCell colSpan={5} className="bg-muted/20 p-4">
                          <div className="space-y-4">
                            {isReviewing && (
                              <div className="p-4 rounded-lg border border-border/50 bg-background/50 space-y-3">
                                <h4 className="text-sm font-medium">Rate this analysis</h4>
                                <div className="flex gap-1">
                                  {([1, 2, 3, 4, 5] as const).map((star) => (
                                    <button
                                      key={star}
                                      onClick={() => setReviewRating(star)}
                                      className="p-1 hover:scale-110 transition-transform"
                                    >
                                      <Star
                                        className={`w-6 h-6 ${
                                          star <= reviewRating
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-muted-foreground hover:text-yellow-300'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                                <Textarea
                                  placeholder="Add a comment (optional)"
                                  value={reviewComment}
                                  onChange={(e) => setReviewComment(e.target.value)}
                                  className="resize-none h-20"
                                />
                                <div className="flex gap-2">
                                  <Button size="sm" onClick={() => handleSubmitReview(result.id)}>
                                    Submit Review
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => {
                                      setReviewingId(null);
                                      setReviewRating(5);
                                      setReviewComment('');
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            )}
                            
                            {isExpanded && (
                              <>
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

                                {result.userReview?.comment && (
                                  <div>
                                    <h4 className="text-xs font-medium text-muted-foreground mb-2">
                                      Your Review
                                    </h4>
                                    <p className="text-sm text-muted-foreground italic">
                                      "{result.userReview.comment}"
                                    </p>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}