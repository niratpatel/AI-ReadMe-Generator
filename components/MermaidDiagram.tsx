import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidDiagramProps {
  chart: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'Inter, sans-serif',
});

export const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderChart = async () => {
      if (!containerRef.current) return;
      
      // Clean the chart input:
      // 1. Remove leading "mermaid" keyword if the AI hallucinated it inside the block
      // 2. Remove backticks if they were included
      // 3. Remove non-breaking spaces (\u00A0)
      // 4. Replace smart quotes with straight quotes
      // 5. Trim whitespace
      const cleanChart = chart
        .replace(/^mermaid\s*/i, '') 
        .replace(/```/g, '')
        .replace(/\u00A0/g, ' ')
        .replace(/[\u2018\u2019]/g, "'") // Replace smart single quotes
        .replace(/[\u201C\u201D]/g, '"') // Replace smart double quotes
        .trim();

      if (!cleanChart) return;

      try {
        // Random ID to prevent conflicts
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        // Mermaid render returns an object { svg: string } in newer versions
        const { svg } = await mermaid.render(id, cleanChart);
        setSvg(svg);
        setError(null);
      } catch (err: any) {
        console.error("Mermaid rendering failed:", err);
        // Extract a readable message if possible
        const msg = err.message || "Syntax error or invalid diagram type.";
        setError(msg);
      }
    };

    renderChart();
  }, [chart]);

  if (error) {
    return (
        <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-red-800 text-sm font-mono my-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2 border-b border-red-100 pb-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                <p className="font-bold text-xs uppercase tracking-wider">Diagram Render Error</p>
            </div>
            <p className="mb-4 text-xs text-red-600 break-words">{error}</p>
            {/* Always show source when there is an error */}
            <div className="relative group">
                <pre className="p-4 bg-white border border-red-200 rounded-md overflow-x-auto text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">
                    {chart}
                </pre>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-100 text-red-600 text-[10px] px-2 py-1 rounded">
                    Raw Source
                </div>
            </div>
        </div>
    )
  }

  return (
    <div 
      ref={containerRef}
      className="mermaid-container flex justify-center py-8 px-4 bg-white rounded-xl border border-gray-100 my-6 overflow-x-auto shadow-sm"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};