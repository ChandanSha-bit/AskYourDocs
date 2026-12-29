import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useChatContext } from '../context/ChatContext';
import { QUESTION_POOL } from './SuggestedQuestions';
import {
  Plus,
  UploadCloud,
  Trash2,
  RefreshCw,
  MessageSquareText,
  Search,
  CornerDownLeft,
  Moon,
  Sun,
} from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onAsk: (question: string) => void;
  focusComposer: () => void;
}

interface PaletteItem {
  id: string;
  label: string;
  hint?: string;
  section: 'Actions' | 'Questions';
  icon: React.ComponentType<{ className?: string }>;
  keywords?: string;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onAsk,
  focusComposer,
}) => {
  const {
    documents,
    clearChatHistory,
    clearDocuments,
    refreshHealth,
    setIsUploadModalOpen,
    theme,
    toggleTheme,
  } = useChatContext();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: 'new-chat',
        label: 'New chat',
        hint: 'Clear the conversation',
        section: 'Actions',
        icon: Plus,
        keywords: 'reset clear conversation',
        run: () => {
          clearChatHistory();
          onClose();
        },
      },
      {
        id: 'upload',
        label: 'Upload documents',
        hint: 'PDF, TXT, MD, HTML, DOCX',
        section: 'Actions',
        icon: UploadCloud,
        keywords: 'file pdf index add',
        run: () => {
          onClose();
          setIsUploadModalOpen(true);
        },
      },
      {
        id: 'focus',
        label: 'Focus message box',
        hint: 'Start typing a question',
        section: 'Actions',
        icon: MessageSquareText,
        keywords: 'input composer type',
        run: () => {
          onClose();
          focusComposer();
        },
      },
      {
        id: 'theme',
        label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
        hint: 'Toggle appearance',
        section: 'Actions',
        icon: theme === 'dark' ? Sun : Moon,
        keywords: 'theme dark light night appearance color',
        run: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'refresh',
        label: 'Refresh backend status',
        hint: 'Re-check models and services',
        section: 'Actions',
        icon: RefreshCw,
        keywords: 'health ping status',
        run: () => {
          refreshHealth();
          onClose();
        },
      },
    ];

    if (documents.length > 0) {
      actions.push({
        id: 'clear-index',
        label: 'Clear vector index',
        hint: `Remove ${documents.length} indexed ${documents.length === 1 ? 'document' : 'documents'}`,
        section: 'Actions',
        icon: Trash2,
        keywords: 'delete documents reset',
        run: () => {
          clearDocuments();
          onClose();
        },
      });
    }

    const questions: PaletteItem[] = QUESTION_POOL.map((q, i) => ({
      id: `q-${i}`,
      label: q,
      section: 'Questions',
      icon: MessageSquareText,
      keywords: 'ask question prompt',
      run: () => {
        onClose();
        onAsk(q);
      },
    }));

    const term = query.trim().toLowerCase();
    const all = [...actions, ...questions];
    if (!term) return all;
    return all.filter((item) =>
      `${item.label} ${item.hint || ''} ${item.keywords || ''}`.toLowerCase().includes(term)
    );
  }, [
    documents,
    query,
    clearChatHistory,
    clearDocuments,
    refreshHealth,
    setIsUploadModalOpen,
    theme,
    toggleTheme,
    onAsk,
    onClose,
    focusComposer,
  ]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const item = items[activeIndex] ?? items[0];
      if (item) item.run();
    }
  };

  const sections: Array<{ name: PaletteItem['section']; entries: Array<{ item: PaletteItem; index: number }> }> = [
    { name: 'Actions', entries: [] },
    { name: 'Questions', entries: [] },
  ];
  items.forEach((item, index) => {
    const section = sections.find((s) => s.name === item.section);
    section?.entries.push({ item, index });
  });

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh] bg-ink/25 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg bg-surface border border-cream-300 rounded-2xl shadow-soft overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 h-12 border-b border-cream-200">
          <Search className="w-4 h-4 text-ink-muted shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search questions…"
            className="flex-1 h-full bg-transparent text-sm text-ink placeholder-ink-faint focus:outline-none"
          />
          <kbd className="kbd">Esc</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[min(60vh,380px)] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-ink-soft">No matches for “{query}”</p>
              <p className="text-xs text-ink-muted mt-1">Try “upload”, “new chat” or a question.</p>
            </div>
          ) : (
            sections
              .filter((s) => s.entries.length > 0)
              .map((section) => (
                <div key={section.name} className="mb-1 last:mb-0">
                  <p className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    {section.name}
                  </p>
                  {section.entries.map(({ item, index }) => {
                    const Icon = item.icon;
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={item.id}
                        data-index={index}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => item.run()}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                          isActive ? 'bg-cream-100 text-ink' : 'text-ink-soft hover:bg-cream-50'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isActive ? 'bg-ink text-cream-50' : 'bg-clay-soft text-clay-dark'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium truncate">{item.label}</span>
                          {item.hint && (
                            <span className="block text-[11px] text-ink-muted truncate mt-0.5">
                              {item.hint}
                            </span>
                          )}
                        </span>
                        {isActive && (
                          <CornerDownLeft className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between px-4 h-10 border-t border-cream-200 bg-cream-50 text-[11px] text-ink-muted">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd> navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="kbd">↵</kbd> select
            </span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd">Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
};
