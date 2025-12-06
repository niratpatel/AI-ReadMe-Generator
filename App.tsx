import React, { useState, useEffect } from 'react';
import { generateMarkdown } from './services/geminiService';
import { MarkdownPreview } from './components/MarkdownPreview';
import { FileText, ArrowRight, Download, Copy, RotateCcw, Sparkles, AlertCircle } from 'lucide-react';

const INITIAL_TEXT = `Lead Scoring & Automation Engine

Technical Name: leads
Odoo Version: 18.0
License: LGPL-3

3. Technical Architecture
The module follows a strict data flow strategy.

graph TD
    subgraph "Sources"
    A[MagicBricks] -->|Webhook| B(Portal Controller)
    C[Housing.com] -->|Cron| D[leads.new]
    end
    D --> F[Create leads.new]

4.2 Odoo System Parameters
Configure the following keys:

Key
Description
Required
Example Value

google.bq.project_id
GCP Project ID
Yes
cleardeals-459513

magicbricks.api.key
Token to validate MB
Yes
Mb_Key_XyZ`;

export default function App() {
  const [inputText, setInputText] = useState<string>(INITIAL_TEXT);
  const [markdownOutput, setMarkdownOutput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

  const handleGenerate = async () => {
    if (!inputText.trim()) return;

    setIsGenerating(true);
    setError(null);
    setMarkdownOutput(""); // Clear previous output to show loading state clearly

    try {
      let result = await generateMarkdown(inputText);
      
      const trimmed = result.trim();
      
      // Strict Check: Only strip if the ENTIRE content is wrapped in a markdown block.
      // We use ^ and $ anchors to ensure we don't match an internal code block 
      // if the AI forgot the outer wrapper or provided preamble text.
      const codeBlockRegex = /^```(?:markdown|md)?\s*([\s\S]*?)\s*```$/i;
      const match = trimmed.match(codeBlockRegex);
      
      if (match && match[1]) {
          result = match[1].trim();
      } else {
          result = trimmed;
      }

      setMarkdownOutput(result);
    } catch (err) {
      setError("Failed to generate markdown. Please try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownOutput);
    // Could add a toast notification here
  };

  const handleDownload = () => {
    const blob = new Blob([markdownOutput], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'readme.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <FileText className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">DocuFormat <span className="text-blue-600">AI</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 hidden sm:block">Powered by Gemini 2.5 Flash</span>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Docs
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden h-[calc(100vh-64px)]">
        
        {/* Input Section */}
        <div className="flex-1 flex flex-col border-r border-gray-200 bg-gray-50 h-full overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gray-400"></span>
              Raw Input
            </h2>
            <button 
              onClick={() => setInputText('')}
              className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          </div>
          <div className="flex-1 relative">
            <textarea
              className="w-full h-full p-6 resize-none focus:outline-none focus:ring-inset focus:ring-2 focus:ring-blue-500/50 bg-gray-50 font-mono text-sm leading-relaxed text-gray-800"
              placeholder="Paste your raw text here (including unformatted tables, descriptions of graphs, headers, etc.)..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
          <div className="p-4 border-t border-gray-200 bg-white">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !inputText.trim()}
              className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white shadow-lg transition-all transform active:scale-[0.98] ${
                isGenerating || !inputText.trim()
                  ? 'bg-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 hover:shadow-blue-500/25'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing with Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Convert to Markdown
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Section */}
        <div className="flex-1 flex flex-col bg-white h-full overflow-hidden">
          <div className="p-3 border-b border-gray-200 flex justify-between items-center bg-white">
            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'preview' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'code' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Source Code
              </button>
            </div>
            
            <div className="flex items-center gap-2">
               {markdownOutput && (
                <>
                  <button 
                    onClick={handleCopy}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Copy to Clipboard"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={handleDownload}
                    className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Download .md"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white scroll-smooth">
            {error ? (
              <div className="h-full flex flex-col items-center justify-center text-red-500 p-8 text-center">
                <AlertCircle className="w-12 h-12 mb-4 opacity-80" />
                <p className="font-medium">{error}</p>
              </div>
            ) : !markdownOutput && !isGenerating ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <ArrowRight className="w-8 h-8 opacity-50" />
                </div>
                <p className="font-medium">Ready to convert</p>
                <p className="text-sm mt-2 max-w-xs text-center">
                  Paste your raw text on the left and click convert to see formatted tables, graphs, and headers here.
                </p>
              </div>
            ) : (
              <div className="h-full">
                {activeTab === 'preview' ? (
                  <div className="prose prose-blue max-w-none p-8">
                     <MarkdownPreview content={markdownOutput} />
                  </div>
                ) : (
                  <pre className="p-6 text-sm font-mono bg-gray-900 text-gray-100 h-full overflow-auto">
                    <code>{markdownOutput}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}