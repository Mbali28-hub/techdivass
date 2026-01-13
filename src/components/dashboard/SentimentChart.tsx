import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart as PieChartIcon } from 'lucide-react';
import type { SentimentStats } from '@/types/sentiment';

interface SentimentChartProps {
  stats: SentimentStats;
}

const COLORS = {
  positive: 'hsl(152, 76%, 45%)',
  negative: 'hsl(0, 84%, 55%)',
  neutral: 'hsl(38, 92%, 50%)',
};

export function SentimentChart({ stats }: SentimentChartProps) {
  const data = [
    { name: 'Positive', value: stats.positive, color: COLORS.positive },
    { name: 'Negative', value: stats.negative, color: COLORS.negative },
    { name: 'Neutral', value: stats.neutral, color: COLORS.neutral },
  ].filter(d => d.value > 0);

  if (stats.total === 0) {
    return (
      <Card className="glass-card">
        <CardHeader className="py-2 sm:py-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Sentiment Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[150px] sm:h-[180px]">
          <p className="text-muted-foreground text-xs sm:text-sm">No data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="py-2 sm:py-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Sentiment Distribution
        </CardTitle>
      </CardHeader>
      <CardContent className="py-2">
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={4}
              dataKey="value"
              stroke="hsl(var(--background))"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 8px 24px -4px hsla(222, 47%, 4%, 0.8)',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Legend
              verticalAlign="bottom"
              height={24}
              formatter={(value) => (
                <span style={{ color: 'hsl(var(--muted-foreground))', fontSize: '12px' }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
