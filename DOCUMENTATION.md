# Sentiment Analyzer - Technical Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [File Structure](#file-structure)
5. [Core Components](#core-components)
6. [Technical Implementation](#technical-implementation)
7. [Error Handling](#error-handling)
8. [Batching Strategy](#batching-strategy)
9. [File Parsing](#file-parsing)
10. [Theme System](#theme-system)
11. [API Integration Guide](#api-integration-guide)
12. [Limitations](#limitations)
13. [Future Improvements](#future-improvements)

---

## Overview

The **Sentiment Analyzer** is a web-based application that performs multi-class sentiment analysis on text data. Built with React, TypeScript, and Tailwind CSS, it provides an intuitive interface for analyzing customer reviews, social media posts, and other text content.

### Key Capabilities
- **Multi-class Classification**: Positive, Negative, and Neutral sentiment detection
- **Confidence Scoring**: Each classification includes a confidence percentage
- **Keyword Extraction**: Identifies sentiment-driving words
- **Explanation Generation**: Provides human-readable reasoning for each classification
- **Batch Processing**: Efficiently handles multiple texts simultaneously
- **Multiple Input Methods**: Direct text entry, file upload (TXT, CSV, JSON, PDF)
- **Export Functionality**: Results exportable in CSV and JSON formats
- **Theme Support**: Light and dark mode with system preference detection

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Interface                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Header    │  │  TextInput  │  │     Visualizations      │  │
│  │ ThemeToggle │  │ FileUpload  │  │ Charts, Stats, Table    │  │
│  └─────────────┘  └──────┬──────┘  └────────────┬────────────┘  │
└────────────────────────────┼──────────────────────┼──────────────┘
                             │                      │
                             ▼                      │
┌─────────────────────────────────────────────────────────────────┐
│                    State Management Layer                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │            useSentimentAnalysis Hook                        ││
│  │  - results: SentimentResult[]                               ││
│  │  - isAnalyzing: boolean                                     ││
│  │  - stats: SentimentStats                                    ││
│  │  - progress: { current, total }                             ││
│  └─────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Processing Layer                            │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │   File Parser    │  │  Batch Processor │  │ Sentiment     │  │
│  │ CSV, JSON, PDF   │  │  Retry Logic     │  │ Analyzer      │  │
│  └──────────────────┘  └──────────────────┘  └───────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Features

### 1. Text Input
- **Direct Entry**: Paste or type text directly into the textarea
- **Batch Mode**: Enter multiple texts (one per line) for bulk analysis
- **Drag & Drop**: Drop files directly onto the input area
- **File Upload**: Click to upload supported file formats

### 2. File Support
| Format | Extension | Description |
|--------|-----------|-------------|
| Plain Text | `.txt` | Each line treated as separate text |
| CSV | `.csv` | First column or text/review/content column extracted |
| JSON | `.json` | Array of strings or objects with text fields |
| PDF | `.pdf` | Text extracted from all pages, split by paragraphs |

### 3. Analysis Output
- **Sentiment Classification**: Positive, Negative, or Neutral
- **Confidence Score**: 0-100% confidence in the classification
- **Keywords**: Up to 5 sentiment-driving words
- **Explanation**: Natural language explanation of the classification

### 4. Visualizations
- **Stats Cards**: Total analyzed, sentiment distribution, average confidence
- **Pie Chart**: Visual sentiment distribution (Recharts)
- **Bar Chart**: Confidence scores across recent results
- **Results Table**: Detailed view with expandable explanations

### 5. Export Options
- **CSV Export**: Spreadsheet-compatible format with all fields
- **JSON Export**: Structured data with metadata and summary

---

## File Structure

```
src/
├── components/
│   ├── dashboard/
│   │   ├── Header.tsx           # App header with theme toggle
│   │   ├── ThemeToggle.tsx      # Light/dark mode switch
│   │   ├── TextInput.tsx        # Text input and file upload
│   │   ├── StatsCards.tsx       # Summary statistics
│   │   ├── SentimentChart.tsx   # Pie chart visualization
│   │   ├── ConfidenceChart.tsx  # Bar chart visualization
│   │   └── ResultsTable.tsx     # Results data table
│   └── ui/                      # shadcn/ui components
├── hooks/
│   ├── useSentimentAnalysis.ts  # Core analysis logic
│   ├── useTheme.ts              # Theme management
│   └── use-toast.ts             # Toast notifications
├── lib/
│   ├── fileParser.ts            # File parsing utilities
│   └── utils.ts                 # General utilities
├── types/
│   └── sentiment.ts             # TypeScript type definitions
├── pages/
│   └── Index.tsx                # Main application page
└── index.css                    # Global styles and CSS variables
```

---

## Core Components

### useSentimentAnalysis Hook

The central hook managing all analysis state and operations.

```typescript
interface UseSentimentAnalysisReturn {
  results: SentimentResult[];
  isAnalyzing: boolean;
  error: string | null;
  stats: SentimentStats;
  progress: { current: number; total: number };
  analyzeTexts: (texts: string[]) => Promise<void>;
  exportResults: (format: 'csv' | 'json') => void;
  clearResults: () => void;
}
```

### Type Definitions

```typescript
type SentimentType = 'positive' | 'negative' | 'neutral';

interface SentimentResult {
  id: string;
  text: string;
  sentiment: SentimentType;
  confidence: number;        // 0-1 scale
  keywords: string[];
  explanation: string;
  timestamp: Date;
}

interface SentimentStats {
  positive: number;
  negative: number;
  neutral: number;
  total: number;
  averageConfidence: number;
}
```

---

## Technical Implementation

### Sentiment Analysis Algorithm (Mock)

The current implementation uses a keyword-based approach for demonstration:

```typescript
// Positive indicators
const positiveWords = [
  'amazing', 'great', 'excellent', 'love', 'wonderful',
  'fantastic', 'best', 'happy', 'perfect', 'good',
  'awesome', 'brilliant', 'outstanding', 'superb',
  'delighted', 'satisfied', 'recommend'
];

// Negative indicators
const negativeWords = [
  'terrible', 'awful', 'bad', 'hate', 'horrible',
  'worst', 'disappointing', 'poor', 'unhappy', 'angry',
  'frustrated', 'never', 'refund', 'broken', 'useless',
  'waste', 'avoid'
];
```

**Confidence Calculation:**
```typescript
confidence = Math.min(0.95, 0.55 + matchCount * 0.08 + sentiment_difference * 0.05);
```

### Production API Integration

For production use, replace the mock analyzer with an actual NLP API:

```typescript
// Example: Hugging Face Inference API
async function analyzeWithHuggingFace(text: string) {
  const response = await fetch(
    'https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HF_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: text }),
    }
  );
  return response.json();
}
```

---

## Error Handling

### Error Types

```typescript
class AnalysisError extends Error {
  code: 'VALIDATION' | 'API' | 'NETWORK' | 'TIMEOUT' | 'UNKNOWN';
  retryable: boolean;
}
```

### Validation Rules

| Rule | Constraint | Error Message |
|------|-----------|---------------|
| Minimum Length | ≥ 3 characters | "Text too short: minimum 3 characters required" |
| Maximum Length | ≤ 10,000 characters | "Text too long: maximum 10,000 characters allowed" |
| Type Check | Must be string | "Invalid input: text must be a non-empty string" |
| Security | No script tags | "Invalid content detected" |

### Retry Strategy

```typescript
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

// Exponential backoff
delay = RETRY_DELAY_MS * Math.pow(2, attempt - 1);
// Attempt 1: 1000ms
// Attempt 2: 2000ms
// Attempt 3: 4000ms
```

---

## Batching Strategy

### Configuration

```typescript
const BATCH_SIZE = 10;      // Texts per batch
const BATCH_DELAY_MS = 100; // Delay between batches
```

### Processing Flow

```
Input: 25 texts
        │
        ▼
┌───────────────────┐
│ Batch 1 (1-10)    │ ──► Process in parallel
└───────────────────┘
        │ 100ms delay
        ▼
┌───────────────────┐
│ Batch 2 (11-20)   │ ──► Process in parallel
└───────────────────┘
        │ 100ms delay
        ▼
┌───────────────────┐
│ Batch 3 (21-25)   │ ──► Process in parallel
└───────────────────┘
        │
        ▼
    Results aggregated
```

### Benefits
- **Prevents API Rate Limiting**: Controlled request frequency
- **Memory Efficiency**: Processes chunks, not entire dataset
- **Progress Tracking**: Real-time updates during processing
- **Error Isolation**: Failed texts don't block others

---

## File Parsing

### CSV Parser

```typescript
// Handles:
// - Quoted fields with commas
// - Header row detection (text, review, comment, content)
// - Empty line filtering

const hasHeader = firstRow.includes('text') || 
                  firstRow.includes('review');
```

### JSON Parser

```typescript
// Supported structures:
// 1. Array of strings: ["text1", "text2"]
// 2. Array of objects: [{ text: "..." }, { review: "..." }]
// 3. Wrapper object: { texts: [...], reviews: [...] }
```

### PDF Parser

Uses `pdfjs-dist` library:
```typescript
// Extracts text from all pages
// Splits by sentences (paragraphs > 10 chars)
// Uses CDN-hosted worker for browser compatibility
```

---

## Theme System

### CSS Variables Architecture

```css
/* Light mode (default) */
:root {
  --background: 0 0% 98%;
  --foreground: 222 47% 11%;
  /* ... */
}

/* Dark mode */
.dark {
  --background: 222 47% 6%;
  --foreground: 210 40% 98%;
  /* ... */
}
```

### Theme Hook

```typescript
function useTheme() {
  // 1. Check localStorage
  // 2. Fall back to system preference
  // 3. Default to dark mode
  
  // Applies class to document.documentElement
  // Persists choice to localStorage
}
```

### Sentiment Colors

| Sentiment | Light Mode | Dark Mode |
|-----------|-----------|-----------|
| Positive | `hsl(152 76% 40%)` | `hsl(152 76% 45%)` |
| Negative | `hsl(0 84% 55%)` | `hsl(0 84% 55%)` |
| Neutral | `hsl(38 92% 45%)` | `hsl(38 92% 50%)` |

---

## API Integration Guide

### Recommended APIs

1. **Hugging Face Inference API**
   - Model: `cardiffnlp/twitter-roberta-base-sentiment`
   - Free tier available
   - Good for social media text

2. **AWS Comprehend**
   - Enterprise-grade
   - Multi-language support
   - Pay-per-request

3. **Google Cloud Natural Language**
   - High accuracy
   - Entity extraction included
   - Document sentiment support

### Integration Steps

1. **Enable Lovable Cloud** for backend functionality
2. **Create Edge Function** to securely call API
3. **Store API Key** in environment secrets
4. **Update Hook** to call edge function instead of mock

```typescript
// Edge function example
export async function POST(req: Request) {
  const { texts } = await req.json();
  
  // Call external API with server-side credentials
  const results = await analyzeWithExternalAPI(texts);
  
  return new Response(JSON.stringify(results));
}
```

---

## Limitations

### Current Mock Implementation

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| Keyword-only detection | May miss context/sarcasm | Use real NLP API |
| English only | No multi-language support | Add language detection |
| No entity recognition | Limited context extraction | Integrate NER |
| Static confidence | Not calibrated | Use model probabilities |

### Technical Constraints

- **File Size**: Maximum 10MB per file
- **PDF Pages**: First 50 pages only (pdfjs-dist)
- **Text Length**: 3-10,000 characters per text
- **Batch Size**: 10 texts processed simultaneously
- **Browser Memory**: Large files may cause slowdown

### API Considerations (Production)

- **Rate Limits**: Most APIs have request limits
- **Cost**: Pay-per-request pricing
- **Latency**: Network round-trip time
- **Availability**: Service downtime possible

---

## Future Improvements

### Planned Features

1. **Real AI Integration**
   - Connect to Hugging Face or similar API
   - Server-side processing via edge functions
   - Secure API key management

2. **Enhanced Visualizations**
   - Word cloud of keywords
   - Sentiment trends over time
   - Comparative analysis between datasets

3. **Additional Export Formats**
   - PDF report generation
   - Excel with charts
   - Markdown summary

4. **Advanced Analysis**
   - Aspect-based sentiment
   - Emotion detection (joy, anger, fear, etc.)
   - Intent classification
   - Topic modeling

5. **User Experience**
   - Save/load analysis sessions
   - Bookmark specific results
   - Annotation capabilities
   - Collaborative features

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or bun package manager

### Installation

```bash
# Clone or remix the project
# Install dependencies
npm install

# Start development server
npm run dev
```

### Usage

1. **Enter Text**: Type or paste text into the input area
2. **Upload File**: Click "Upload File" or drag & drop
3. **Analyze**: Click "Analyze Sentiment"
4. **Review Results**: Check charts and table
5. **Export**: Download as CSV or JSON

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes following existing patterns
4. Test thoroughly
5. Submit a pull request

---

## License

MIT License - See LICENSE file for details.

---

*Documentation last updated: January 2026*
