import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types/chat';
import { SourceViewer } from './SourceViewer';
import { Copy, Check, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  isLast: boolean;
  onRegenerate?: () => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLast, onRegenerate }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`group flex gap-3 py-4 animate-fade-in ${isUser ? 'justify-end' : ''}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center shrink-0 mt-0.5 shadow-soft">
          <Sparkles className="w-3.5 h-3.5 text-cream-50" />
        </div>
      )}

      {/* Content */}
      <div className={`min-w-0 ${isUser ? 'max-w-[82%] flex flex-col items-end' : 'flex-1'}`}>
        <div className={`flex items-center gap-2 mb-1.5 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-xs font-medium text-ink-soft">{isUser ? 'You' : 'Assistant'}</span>
          <span className="text-[10px] text-ink-faint">{message.timestamp}</span>

          {!isUser && message.isStreaming && (
            <span className="flex items-center gap-1 text-[10px] text-clay font-medium">
              <span className="w-1 h-1 rounded-full bg-clay animate-pulse" />
              writing
            </span>
          )}

          {!isUser && message.content && (
            <div className="flex items-center gap-0.5 ml-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-cream-200 transition-colors"
                title="Copy answer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-sage" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              {isLast && !message.isStreaming && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-cream-200 transition-colors"
                  title="Regenerate response"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {isUser ? (
          <div className="px-4 py-2.5 rounded-2xl rounded-tr-md bg-surface border border-cream-300 text-sm text-ink leading-relaxed whitespace-pre-wrap">
            {message.content}
          </div>
        ) : (
          <div className="w-full">
            {/* Message Text / Markdown */}
            <div className="prose prose-sm max-w-none text-sm text-ink leading-relaxed">
              {message.content ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
              ) : message.isStreaming ? (
                <span className="inline-block w-1.5 h-4 rounded-sm bg-clay/70 animate-pulse align-middle" />
              ) : null}
            </div>

            {/* Error Flag */}
            {message.isError && (
              <div className="mt-2.5 flex items-center gap-2 text-xs text-brick font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Response failed. Check the backend console and API keys.</span>
              </div>
            )}

            {/* Source Citations */}
            {!isUser && message.sources && message.sources.length > 0 && (
              <SourceViewer sources={message.sources} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
