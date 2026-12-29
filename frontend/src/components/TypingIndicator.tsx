import React from 'react';
import { Sparkles } from 'lucide-react';

interface TypingIndicatorProps {
  sourceCount?: number;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ sourceCount = 0 }) => {
  const hasSources = sourceCount > 0;

  return (
    <div className="flex items-start gap-3 py-4 animate-fade-in" role="status" aria-live="polite">
      <div className="relative w-8 h-8 rounded-full bg-ink flex items-center justify-center shrink-0 shadow-soft">
        <Sparkles className="w-3.5 h-3.5 text-cream-50 animate-pulse" />
        <span className="absolute -inset-1 rounded-full border border-clay/30 animate-ping" />
      </div>

      <div className="flex items-center gap-2 pt-1.5">
        <span className="text-xs text-ink-muted transition-all">
          {hasSources
            ? `Reading ${sourceCount} ${sourceCount === 1 ? 'source' : 'sources'} · composing answer`
            : 'Searching your documents'}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-clay animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1 h-1 rounded-full bg-clay animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1 h-1 rounded-full bg-clay animate-bounce" style={{ animationDelay: '300ms' }} />
        </span>
      </div>
    </div>
  );
};
