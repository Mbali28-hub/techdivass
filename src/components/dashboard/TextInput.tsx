import { useState, useCallback } from 'react';
import { Upload, FileText, Send, Loader2, FileJson, FileSpreadsheet, AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseFile } from '@/lib/fileParser';
import { toast } from '@/hooks/use-toast';

interface TextInputProps {
  onAnalyze: (texts: string[]) => void;
  isAnalyzing: boolean;
  onClear?: () => void;
}

const SUPPORTED_EXTENSIONS = ['.txt', '.csv', '.json', '.pdf'];
const SUPPORTED_TYPES = ['text/plain', 'text/csv', 'application/json', 'application/pdf'];

export function TextInput({ onAnalyze, isAnalyzing, onClear }: TextInputProps) {
  const [text, setText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClear = () => {
    setText('');
    setError(null);
    onClear?.();
    toast({
      title: 'Cleared',
      description: 'Text field and results have been cleared.',
    });
  };

  const validateText = (input: string): { valid: boolean; error?: string } => {
    const trimmed = input.trim();
    
    if (!trimmed) {
      return { valid: false, error: 'Please enter some text to analyze' };
    }
    
    if (trimmed.length < 3) {
      return { valid: false, error: 'Text must be at least 3 characters long' };
    }
    
    if (trimmed.length > 50000) {
      return { valid: false, error: 'Text exceeds maximum length of 50,000 characters' };
    }
    
    return { valid: true };
  };

  const handleSubmit = () => {
    setError(null);
    
    const validation = validateText(text);
    if (!validation.valid) {
      setError(validation.error || 'Invalid input');
      toast({
        title: 'Validation Error',
        description: validation.error,
        variant: 'destructive',
      });
      return;
    }
    
    const texts = text
      .split('\n')
      .map(t => t.trim())
      .filter(t => t.length >= 3);
    
    if (texts.length === 0) {
      setError('No valid text entries found. Each line must have at least 3 characters.');
      return;
    }
    
    onAnalyze(texts);
  };

  const handleFileUpload = useCallback(async (file: File) => {
    setError(null);
    setIsProcessingFile(true);
    
    try {
      const result = await parseFile(file);
      
      if (result.error) {
        setError(result.error);
        toast({
          title: 'File Processing Error',
          description: result.error,
          variant: 'destructive',
        });
        return;
      }
      
      if (result.texts.length === 0) {
        setError('No valid text content found in file');
        toast({
          title: 'Empty File',
          description: 'The file contains no analyzable text content.',
          variant: 'destructive',
        });
        return;
      }
      
      setText(result.texts.join('\n'));
      toast({
        title: 'File Loaded',
        description: `Extracted ${result.texts.length} text entries from ${file.name}`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process file';
      setError(message);
      toast({
        title: 'File Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsProcessingFile(false);
    }
  }, []);

  const isValidFile = (file: File): boolean => {
    const fileName = file.name.toLowerCase();
    const isValidExt = SUPPORTED_EXTENSIONS.some(ext => fileName.endsWith(ext));
    const isValidType = SUPPORTED_TYPES.includes(file.type);
    return isValidExt || isValidType;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);
    
    const file = e.dataTransfer.files[0];
    if (!file) return;
    
    if (!isValidFile(file)) {
      setError(`Unsupported file type. Supported formats: ${SUPPORTED_EXTENSIONS.join(', ')}`);
      toast({
        title: 'Invalid File Type',
        description: `Please upload a ${SUPPORTED_EXTENSIONS.join(', ')} file.`,
        variant: 'destructive',
      });
      return;
    }
    
    handleFileUpload(file);
  }, [handleFileUpload]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setError(null);
    
    if (!isValidFile(file)) {
      setError(`Unsupported file type. Supported formats: ${SUPPORTED_EXTENSIONS.join(', ')}`);
      return;
    }
    
    handleFileUpload(file);
    // Reset input so same file can be selected again
    e.target.value = '';
  };

  const getFileIcon = () => {
    if (isProcessingFile) return <Loader2 className="w-8 h-8 text-primary mx-auto mb-2 animate-spin" />;
    return <Upload className="w-8 h-8 text-primary mx-auto mb-2" />;
  };

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5 text-primary" />
            Input Text
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!text.trim() && !isAnalyzing}
            className="h-8 px-2 text-muted-foreground hover:text-foreground"
            title="Clear text and results"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive" className="animate-fade-in">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        <div
          className={`relative rounded-lg border-2 border-dashed transition-all duration-200 ${
            isDragging 
              ? 'border-primary bg-primary/5' 
              : error 
                ? 'border-destructive/50 hover:border-destructive' 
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
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            disabled={isProcessingFile}
          />
          
          {isDragging && (
            <div className="absolute inset-0 flex items-center justify-center bg-primary/10 rounded-lg backdrop-blur-sm">
              <div className="text-center">
                {getFileIcon()}
                <p className="text-sm text-primary">Drop file here</p>
                <p className="text-xs text-muted-foreground mt-1">CSV, JSON, PDF, or TXT</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex-1">
            <input
              type="file"
              accept=".txt,.csv,.json,.pdf"
              className="hidden"
              onChange={handleFileInput}
              disabled={isProcessingFile || isAnalyzing}
            />
            <Button 
              variant="outline" 
              className="w-full" 
              asChild
              disabled={isProcessingFile || isAnalyzing}
            >
              <span className="cursor-pointer flex items-center justify-center">
                {isProcessingFile ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload File
                  </>
                )}
              </span>
            </Button>
          </label>
          
          <Button 
            onClick={handleSubmit} 
            disabled={!text.trim() || isAnalyzing || isProcessingFile}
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

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Supported formats:</span>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted/50">
            <FileText className="w-3 h-3" />
            TXT
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted/50">
            <FileSpreadsheet className="w-3 h-3" />
            CSV
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted/50">
            <FileJson className="w-3 h-3" />
            JSON
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-muted/50">
            <FileText className="w-3 h-3" />
            PDF
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
