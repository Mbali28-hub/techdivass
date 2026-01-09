import { useState, useCallback } from 'react';
import { Upload, FileText, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TextInputProps {
  onAnalyze: (texts: string[]) => void;
  isAnalyzing: boolean;
}

export function TextInput({ onAnalyze, isAnalyzing }: TextInputProps) {
  const [text, setText] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleSubmit = () => {
    if (!text.trim()) return;
    const texts = text.split('\n').filter(t => t.trim());
    onAnalyze(texts);
  };

  const handleFileUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setText(content);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/plain' || file.type === 'text/csv' || file.name.endsWith('.txt') || file.name.endsWith('.csv'))) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="w-5 h-5 text-primary" />
          Input Text
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={`relative rounded-lg border-2 border-dashed transition-all duration-200 ${
            isDragging 
              ? 'border-primary bg-primary/5' 
              : 'border-border/50 hover:border-border'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <Textarea
            placeholder="Enter text to analyze... (one per line for batch processing)&#10;&#10;Example:&#10;This product is amazing! Great quality and fast shipping.&#10;Terrible experience, would not recommend.&#10;The service was okay, nothing special."
            className="min-h-[200px] resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          
          {isDragging && (
            <div className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-lg backdrop-blur-sm">
              <div className="text-center">
                <Upload className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-primary">Drop file here</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex-1">
            <input
              type="file"
              accept=".txt,.csv"
              className="hidden"
              onChange={handleFileInput}
            />
            <Button variant="outline" className="w-full" asChild>
              <span className="cursor-pointer">
                <Upload className="w-4 h-4 mr-2" />
                Upload File
              </span>
            </Button>
          </label>
          
          <Button 
            onClick={handleSubmit} 
            disabled={!text.trim() || isAnalyzing}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground glow-effect"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Analyze Sentiment
              </>
            )}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Supports .txt and .csv files. Each line will be analyzed separately for batch processing.
        </p>
      </CardContent>
    </Card>
  );
}
