import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { MermaidDiagram } from './MermaidDiagram';

interface MarkdownPreviewProps {
  content: string;
}

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        code({ node, inline, className, children, ...props }: any) {
          const match = /language-(\w+)/.exec(className || '');
          const language = match ? match[1] : '';
          const codeContent = String(children).replace(/\n$/, '').trim();

          // Handle Mermaid Diagrams
          if (!inline && language === 'mermaid') {
            return <MermaidDiagram chart={codeContent} />;
          }

          // Handle Standard Syntax Highlighting
          return !inline && match ? (
            <div className="rounded-lg overflow-hidden my-4 shadow-sm border border-gray-200">
                <div className="bg-gray-100 px-4 py-1 text-xs text-gray-500 font-mono uppercase tracking-wider border-b border-gray-200 flex justify-between select-none">
                    <span>{language}</span>
                </div>
                <SyntaxHighlighter
                {...props}
                style={oneLight}
                language={language}
                PreTag="div"
                customStyle={{ margin: 0, borderRadius: 0, background: '#ffffff', fontSize: '0.875rem' }}
                >
                {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
            </div>
          ) : (
            <code {...props} className="bg-gray-100 text-red-500 px-1.5 py-0.5 rounded text-sm font-mono">
              {children}
            </code>
          );
        },
        // Custom Table Styling to ensure visibility
        table({ children }) {
            return (
                <div className="overflow-x-auto my-6 rounded-lg border border-gray-200 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200 bg-white">
                        {children}
                    </table>
                </div>
            );
        },
        thead({ children }) {
            return <thead className="bg-gray-50 text-gray-700">{children}</thead>;
        },
        th({ children }) {
            return (
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold uppercase tracking-wider border-b border-gray-200">
                    {children}
                </th>
            );
        },
        tbody({ children }) {
            return <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>;
        },
        tr({ children }) {
            return <tr className="hover:bg-gray-50 transition-colors">{children}</tr>;
        },
        td({ children }) {
            return <td className="px-6 py-4 whitespace-normal text-sm text-gray-700 align-top">{children}</td>;
        },
        // Text styling
        h1({children}) { return <h1 className="text-3xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-200 mt-8 first:mt-0">{children}</h1> },
        h2({children}) { return <h2 className="text-2xl font-bold text-gray-800 mb-4 mt-8 flex items-center gap-2"><span className="w-1 h-6 bg-blue-500 rounded-full inline-block"></span>{children}</h2> },
        h3({children}) { return <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-6">{children}</h3> },
        ul({children}) { return <ul className="list-disc pl-5 mb-4 space-y-1 text-gray-700 marker:text-blue-500">{children}</ul> },
        ol({children}) { return <ol className="list-decimal pl-5 mb-4 space-y-1 text-gray-700 marker:text-blue-500">{children}</ol> },
        p({children}) { return <p className="mb-4 leading-relaxed text-gray-700">{children}</p> },
        a({children, href}) { return <a href={href} className="text-blue-600 hover:underline font-medium" target="_blank" rel="noopener noreferrer">{children}</a> },
        blockquote({children}) { return <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-600 my-6 bg-blue-50 py-3 pr-4 rounded-r">{children}</blockquote> },
        hr() { return <hr className="my-8 border-gray-200" /> }
      }}
    >
      {content}
    </ReactMarkdown>
  );
};