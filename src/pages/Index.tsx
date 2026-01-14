import { Header } from '@/components/dashboard/Header';
import { TextInput } from '@/components/dashboard/TextInput';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { SentimentChart } from '@/components/dashboard/SentimentChart';
import { ConfidenceChart } from '@/components/dashboard/ConfidenceChart';
import { ResultsTable } from '@/components/dashboard/ResultsTable';
import { useSentimentAnalysis } from '@/hooks/useSentimentAnalysis';
import type { UserReview } from '@/types/sentiment';

const Index = () => {
  const { results, isAnalyzing, stats, analyzeTexts, exportResults, addReview, clearResults } = useSentimentAnalysis();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Hero Section */}
        <section className="text-center py-6 sm:py-8 animate-fade-in">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
            <span className="gradient-text">Sentiment Senses</span> - AI Analysis
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Analyze customer reviews, social media posts, and text data with advanced NLP. 
            Get instant insights with confidence scores and keyword extraction.
          </p>
        </section>

        {/* Stats Overview */}
        <section className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <StatsCards stats={stats} />
        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <TextInput onAnalyze={analyzeTexts} isAnalyzing={isAnalyzing} onClear={clearResults} />
            <SentimentChart stats={stats} />
          </div>

          {/* Right Column */}
          <div className="space-y-2 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <ConfidenceChart results={results} />
            <ResultsTable results={results} onExport={exportResults} onReview={addReview} />
          </div>
        </div>

        {/* Footer Info */}
        <section className="text-center py-6 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            Powered by AI • Supports batch processing • Export to CSV/JSON
          </p>
        </section>
      </main>
    </div>
  );
};

export default Index;
