import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';
import type { SentimentResult } from '@/types/sentiment';

interface ConfidenceChartProps {
  results: SentimentResult[];
}

const COLORS = {
  positive: 'hsl(152, 76%, 45%)',
  negative: 'hsl(0, 84%, 55%)',
  neutral: 'hsl(38, 92%, 50%)',
};

export function ConfidenceChart({ results }: ConfidenceChartProps) {
  const data = results.slice(0, 10).map((result, index) => ({
    name: `#${index + 1}`,
    confidence: Math.round(result.confidence * 100),
    sentiment: result.sentiment,
    text: result.text.slice(0, 30) + (result.text.length > 30 ? '...' : ''),
  }));

  if (results.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader className="py-2 sm:py-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Confidence Scores
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[120px] sm:h-[140px]">
          <p className="text-muted-foreground text-xs sm:text-sm">No data to display</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="py-2 sm:py-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Confidence Scores
        </CardTitle>
      </CardHeader>
      <CardContent className="py-2">
        <ResponsiveContainer width="100%" height={Math.min(data.length * 28, 140)}>
          <BarChart data={data} layout="vertical" margin={{ left: 5, right: 5 }}>
            <XAxis 
              type="number" 
              domain={[0, 100]}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              width={30}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 8px 24px -4px hsla(222, 47%, 4%, 0.8)',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number, name: string, props: any) => [
                `${value}%`,
                `Confidence (${props.payload.sentiment})`
              ]}
            />
            <Bar 
              dataKey="confidence" 
              radius={[0, 4, 4, 0]}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.sentiment as keyof typeof COLORS]} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
