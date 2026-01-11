import { toast } from '@/hooks/use-toast';

export interface ParseResult {
  texts: string[];
  error?: string;
}

/**
 * Parse CSV file and extract text content
 */
export async function parseCSV(content: string): Promise<ParseResult> {
  try {
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      return { texts: [], error: 'CSV file is empty' };
    }
    
    // Try to detect if first row is header
    const firstRow = lines[0].toLowerCase();
    const hasHeader = firstRow.includes('text') || firstRow.includes('review') || 
                      firstRow.includes('comment') || firstRow.includes('content');
    
    const dataLines = hasHeader ? lines.slice(1) : lines;
    
    const texts: string[] = [];
    
    for (const line of dataLines) {
      // Handle quoted CSV fields
      const match = line.match(/^"([^"]*)"/) || line.match(/^([^,]*)/);
      if (match && match[1]?.trim()) {
        texts.push(match[1].trim().replace(/""/g, '"'));
      } else if (line.trim()) {
        // Fallback: take the whole line if no comma-separated structure
        texts.push(line.trim());
      }
    }
    
    return { texts };
  } catch (error) {
    return { 
      texts: [], 
      error: error instanceof Error ? error.message : 'Failed to parse CSV file' 
    };
  }
}

/**
 * Parse JSON file and extract text content
 */
export async function parseJSON(content: string): Promise<ParseResult> {
  try {
    const data = JSON.parse(content);
    const texts: string[] = [];
    
    // Handle array of strings
    if (Array.isArray(data)) {
      for (const item of data) {
        if (typeof item === 'string' && item.trim()) {
          texts.push(item.trim());
        } else if (typeof item === 'object' && item !== null) {
          // Look for text-like fields
          const textField = item.text || item.content || item.review || 
                           item.comment || item.message || item.body;
          if (typeof textField === 'string' && textField.trim()) {
            texts.push(textField.trim());
          }
        }
      }
    } else if (typeof data === 'object' && data !== null) {
      // Handle object with texts array
      const textArray = data.texts || data.reviews || data.comments || data.data;
      if (Array.isArray(textArray)) {
        return parseJSON(JSON.stringify(textArray));
      }
    }
    
    if (texts.length === 0) {
      return { 
        texts: [], 
        error: 'No text content found in JSON. Expected array of strings or objects with text/content/review fields.' 
      };
    }
    
    return { texts };
  } catch (error) {
    return { 
      texts: [], 
      error: 'Invalid JSON format. Please check the file structure.' 
    };
  }
}

/**
 * Parse PDF file using browser-based extraction
 * Uses pdf.js via CDN to avoid build issues
 */
export async function parsePDF(file: File): Promise<ParseResult> {
  try {
    // Dynamically load pdf.js from CDN
    const pdfjsLib = await loadPdfJs();
    
    if (!pdfjsLib) {
      return { texts: [], error: 'Failed to load PDF parser. Please try again.' };
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    
    const texts: string[] = [];
    
    for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
        .trim();
      
      if (pageText) {
        // Split by paragraphs/sentences for better analysis
        const paragraphs = pageText.split(/(?<=[.!?])\s+/).filter(p => p.trim().length > 10);
        texts.push(...paragraphs);
      }
    }
    
    if (texts.length === 0) {
      return { texts: [], error: 'No text content found in PDF' };
    }
    
    return { texts };
  } catch (error) {
    console.error('PDF parsing error:', error);
    return { 
      texts: [], 
      error: error instanceof Error ? error.message : 'Failed to parse PDF file. The file may be corrupted or password protected.' 
    };
  }
}

/**
 * Dynamically load pdf.js from CDN
 */
let pdfJsPromise: Promise<any> | null = null;

async function loadPdfJs(): Promise<any> {
  // Return cached promise if already loading/loaded
  if (pdfJsPromise) {
    return pdfJsPromise;
  }
  
  // Check if already loaded
  if ((window as any).pdfjsLib) {
    return (window as any).pdfjsLib;
  }
  
  pdfJsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.async = true;
    
    script.onload = () => {
      const pdfjsLib = (window as any).pdfjsLib;
      if (pdfjsLib) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      } else {
        reject(new Error('pdf.js failed to initialize'));
      }
    };
    
    script.onerror = () => {
      pdfJsPromise = null;
      reject(new Error('Failed to load pdf.js library'));
    };
    
    document.head.appendChild(script);
  });
  
  return pdfJsPromise;
}

/**
 * Parse plain text file
 */
export async function parseText(content: string): Promise<ParseResult> {
  const lines = content.split('\n').filter(line => line.trim());
  
  if (lines.length === 0) {
    return { texts: [], error: 'Text file is empty' };
  }
  
  return { texts: lines.map(l => l.trim()) };
}

/**
 * Main file parser - routes to appropriate parser based on file type
 */
export async function parseFile(file: File): Promise<ParseResult> {
  const fileName = file.name.toLowerCase();
  const fileType = file.type;
  
  // Validate file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return { texts: [], error: 'File size exceeds 10MB limit' };
  }
  
  try {
    if (fileName.endsWith('.pdf') || fileType === 'application/pdf') {
      toast({
        title: 'Processing PDF',
        description: 'Extracting text from PDF, please wait...',
      });
      return await parsePDF(file);
    }
    
    if (fileName.endsWith('.json') || fileType === 'application/json') {
      const content = await file.text();
      return await parseJSON(content);
    }
    
    if (fileName.endsWith('.csv') || fileType === 'text/csv') {
      const content = await file.text();
      return await parseCSV(content);
    }
    
    if (fileName.endsWith('.txt') || fileType === 'text/plain') {
      const content = await file.text();
      return await parseText(content);
    }
    
    return { 
      texts: [], 
      error: `Unsupported file type: ${fileName.split('.').pop() || 'unknown'}. Supported: TXT, CSV, JSON, PDF` 
    };
  } catch (error) {
    return { 
      texts: [], 
      error: error instanceof Error ? error.message : 'Failed to read file' 
    };
  }
}
