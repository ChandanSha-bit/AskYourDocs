import React, { useState } from 'react';
import { SourceCitation } from '../types/chat';
import { ChevronDown } from 'lucide-react';

interface SourceViewerProps {
  sources: SourceCitation[];
}

export const SourceViewer: React.FC<SourceViewerProps> = ({ sources }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted mb-2">
        Sources ({sources.length})
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {sources.map((source, index) => {
          const isExpanded = expandedIndex === index;
          const scorePercent = Math.round(source.similarityScore * 100);

          return (
            <div
              key={index}
              className={`rounded-xl bg-surface border overflow-hidden transition-all duration-200 ${
                isExpanded
                  ? 'border-clay/40 shadow-soft'
                  : 'border-cream-300 hover:border-cream-400'
              }`}
            >
              <button
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                aria-expanded={isExpanded}
                className="w-full p-3 flex items-center justify-between gap-2 text-left hover:bg-cream-50 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-clay-soft text-clay-dark flex items-center justify-center shrink-0 text-[10px] font-semibold">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink truncate">{source.filename}</p>
                    <p className="text-[10px] text-ink-muted mt-0.5">
                      Chunk #{source.chunkNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-clay-soft text-clay-dark">
                    {scorePercent}% match
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Animated reveal */}
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-3 py-3 border-t border-cream-200 bg-cream-50 text-xs text-ink-soft leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap select-text font-mono">
                    {source.text}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
