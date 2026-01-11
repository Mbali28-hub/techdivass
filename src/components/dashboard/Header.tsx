import { Brain, Sparkles } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center glow-effect">
                <Brain className="w-5 h-5 text-primary" />
              </div>
              <Sparkles className="w-3 h-3 text-primary absolute -top-1 -right-1 animate-pulse-slow" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                <span className="gradient-text">Sentiment</span>
                <span className="text-foreground"> Analyzer</span>
              </h1>
              <p className="text-xs text-muted-foreground">AI-Powered Text Analysis</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50">
              <div className="w-2 h-2 rounded-full bg-[hsl(var(--sentiment-positive))] animate-pulse" />
              <span className="text-xs text-muted-foreground">Ready to analyze</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
