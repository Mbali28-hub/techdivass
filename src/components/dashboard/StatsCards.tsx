import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { SentimentStats } from '@/types/sentiment';

interface StatsCardsProps {
  stats: SentimentStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: 'Positive',
      value: stats.positive,
      percentage: stats.total > 0 ? Math.round((stats.positive / stats.total) * 100) : 0,
      icon: TrendingUp,
      colorClass: 'text-sentiment-positive',
      bgClass: 'bg-sentiment-positive-bg',
      borderClass: 'border-sentiment-positive/30',
    },
    {
      label: 'Negative',
      value: stats.negative,
      percentage: stats.total > 0 ? Math.round((stats.negative / stats.total) * 100) : 0,
      icon: TrendingDown,
      colorClass: 'text-sentiment-negative',
      bgClass: 'bg-sentiment-negative-bg',
      borderClass: 'border-sentiment-negative/30',
    },
    {
      label: 'Neutral',
      value: stats.neutral,
      percentage: stats.total > 0 ? Math.round((stats.neutral / stats.total) * 100) : 0,
      icon: Minus,
      colorClass: 'text-sentiment-neutral',
      bgClass: 'bg-sentiment-neutral-bg',
      borderClass: 'border-sentiment-neutral/30',
    },
    {
      label: 'Confidence',
      value: `${Math.round(stats.averageConfidence * 100)}%`,
      percentage: Math.round(stats.averageConfidence * 100),
      icon: BarChart3,
      colorClass: 'text-primary',
      bgClass: 'bg-primary/10',
      borderClass: 'border-primary/30',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card 
          key={card.label} 
          className={`glass-card border ${card.borderClass} transition-all duration-300 hover:scale-[1.02]`}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${card.bgClass}`}>
                <card.icon className={`w-4 h-4 ${card.colorClass}`} />
              </div>
              <span className={`text-2xl font-bold ${card.colorClass}`}>
                {card.value}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${card.bgClass.replace('/10', '')}`}
                  style={{ 
                    width: `${card.percentage}%`,
                    backgroundColor: `hsl(var(--sentiment-${card.label.toLowerCase()}, var(--primary)))`
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
