import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { useChatContext } from '../context/ChatContext';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';
import { ChatMessage } from '../components/ChatMessage';
import { TypingIndicator } from '../components/TypingIndicator';
import { SuggestedQuestions } from '../components/SuggestedQuestions';
import { DocumentUploadModal } from '../components/DocumentUploadModal';
import { ToastContainer } from '../components/Toast';
import { CommandPalette } from '../components/CommandPalette';
import { GokuBot, GokuMode } from '../components/GokuBot';
import { Send, Square, Sparkles, UploadCloud, ArrowDown } from 'lucide-react';

export const ChatPage: React.FC = () => {
  const { messages, isLoading, sendMessage, stopGeneration, regenerateAnswer } = useChat();
  const { documents, isUploadModalOpen, setIsUploadModalOpen, setPendingUploadFiles } =
    useChatContext();
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isUltra, setIsUltra] = useState(false);
  const [ultraCount, setUltraCount] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragDepth = useRef(0);
  const ultraTimer = useRef<number | null>(null);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Auto-grow the composer textarea as the user types
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  // Global keyboard shortcuts: Ctrl/Cmd+K opens the command palette, "/" focuses the composer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !isPaletteOpen) {
        const target = e.target as HTMLElement | null;
        const isEditable =
          !!target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
        if (!isEditable) {
          e.preventDefault();
          textareaRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaletteOpen]);

  // Global drag & drop: dropping files anywhere opens the uploader pre-filled
  useEffect(() => {
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types || []).includes('Files');

    // When the upload modal is already open it handles its own dropzone.
    const onDragEnter = (e: DragEvent) => {
      if (isUploadModalOpen || !hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!isUploadModalOpen && hasFiles(e)) e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (isUploadModalOpen || !hasFiles(e)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setIsDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (isUploadModalOpen || !hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length > 0) {
        setPendingUploadFiles(files);
        setIsUploadModalOpen(true);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [isUploadModalOpen, setIsUploadModalOpen, setPendingUploadFiles]);

  const handleScroll = () => {
    const el = mainRef.current;
    if (!el) return;
    setShowScrollButton(el.scrollHeight - el.scrollTop - el.clientHeight > 160);
  };

  // Goku powers up into Ultra Instinct whenever a message is sent
  const triggerUltra = () => {
    setIsUltra(true);
    setUltraCount((c) => c + 1);
    if (ultraTimer.current) window.clearTimeout(ultraTimer.current);
    ultraTimer.current = window.setTimeout(() => {
      setIsUltra(false);
      ultraTimer.current = null;
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (ultraTimer.current) window.clearTimeout(ultraTimer.current);
    };
  }, []);

  const handleAsk = (question: string) => {
    if (!question.trim() || isLoading) return;
    triggerUltra();
    sendMessage(question);
    setShowScrollButton(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const text = input;
    setInput('');
    handleAsk(text);
  };

  const gokuMode: GokuMode = isUltra
    ? 'ultra'
    : input.trim().length > 0
    ? 'running'
    : 'idle';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-cream-100 font-sans text-ink">
      {/* Sidebar (static on desktop, slide-over drawer on mobile) */}
      <Sidebar mobileOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Chat Layout */}
      <div className="flex-1 flex flex-col h-full min-w-0 relative">
        <Header
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenPalette={() => setIsPaletteOpen(true)}
        />

        {/* Scrollable messages + floating controls */}
        <div className="relative flex-1 min-h-0">
          <main
            ref={mainRef}
            onScroll={handleScroll}
            className="h-full overflow-y-auto px-4 md:px-8"
          >
            {messages.length === 0 ? (
              <div className="relative max-w-2xl mx-auto min-h-full flex flex-col items-center justify-center py-12 text-center">
                {/* Soft ambient glow */}
                <div className="pointer-events-none absolute inset-x-0 top-8 h-64 bg-[radial-gradient(closest-side,var(--ambient-glow),transparent)] blur-2xl" />

                <div className="relative flex flex-col items-center w-full">
                  <div className="w-12 h-12 rounded-2xl bg-ink flex items-center justify-center shadow-soft mb-5">
                    <Sparkles className="w-5 h-5 text-cream-50" />
                  </div>

                  <h2 className="font-display text-2xl md:text-3xl font-semibold text-ink tracking-tight">
                    Ask your documents anything
                  </h2>
                  <p className="text-sm text-ink-muted max-w-md mt-3 leading-relaxed">
                    Upload PDFs, notes, or web pages and get grounded answers with cited
                    sources — powered by Pinecone retrieval and Groq.
                  </p>

                  {documents.length === 0 ? (
                    <div className="mt-8 w-full max-w-sm p-6 rounded-2xl bg-surface border border-cream-300 shadow-soft">
                      <div className="w-10 h-10 rounded-xl bg-clay-soft flex items-center justify-center mx-auto mb-3">
                        <UploadCloud className="w-5 h-5 text-clay-dark" />
                      </div>
                      <h3 className="text-sm font-semibold text-ink">No documents indexed yet</h3>
                      <p className="text-xs text-ink-muted mt-1.5 mb-4 leading-relaxed">
                        Add your first document to unlock retrieval-augmented answers.
                      </p>
                      <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-ink text-cream-50 text-xs font-medium hover:bg-ink-soft transition-colors"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Upload documents</span>
                      </button>
                    </div>
                  ) : (
                    <SuggestedQuestions onSelect={handleAsk} />
                  )}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto py-4">
                {messages.map((msg, index) => {
                  const isEmptyStreaming = msg.role === 'assistant' && msg.isStreaming && !msg.content;
                  if (isEmptyStreaming) {
                    return (
                      <TypingIndicator
                        key={msg.id || index}
                        sourceCount={msg.sources?.length || 0}
                      />
                    );
                  }
                  return (
                    <ChatMessage
                      key={msg.id || index}
                      message={msg}
                      isLast={index === messages.length - 1}
                      onRegenerate={regenerateAnswer}
                    />
                  );
                })}

                <div ref={messagesEndRef} />
              </div>
            )}
          </main>

          {/* Scroll to latest */}
          {showScrollButton && messages.length > 0 && (
            <button
              onClick={scrollToBottom}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-surface border border-cream-300 shadow-soft text-ink-soft hover:text-ink hover:border-cream-400 transition-all animate-fade-in"
              title="Scroll to latest"
              aria-label="Scroll to latest message"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Composer */}
        <div className="px-4 md:px-8 pt-2 pb-4 bg-cream-100">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="flex items-end gap-2 bg-surface border border-cream-300 rounded-2xl p-2 pl-4 shadow-soft focus-within:border-clay/60 focus-within:ring-4 focus-within:ring-clay/10 transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  documents.length === 0
                    ? 'Upload documents to start asking questions…'
                    : 'Ask a question about your documents…'
                }
                rows={1}
                className="flex-1 bg-transparent py-2.5 text-sm text-ink placeholder-ink-faint resize-none focus:outline-none min-h-[40px] max-h-40 leading-relaxed"
              />

              {/* Tiny Goku: runs while typing, Ultra Instinct on send */}
              <GokuBot mode={gokuMode} ultraKey={ultraCount} />

              {isLoading ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-brick text-white text-xs font-medium hover:bg-brick/90 transition-colors shrink-0"
                  title="Stop generation"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-ink text-cream-50 hover:bg-ink-soft disabled:bg-cream-200 disabled:text-ink-faint transition-colors shrink-0"
                  title="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-[11px] text-center text-ink-faint mt-2.5">
              Answers are grounded in your uploaded documents
              <span className="hidden sm:inline">
                {' '}
                · Press <kbd className="kbd">{modKey} K</kbd> for commands
              </span>
            </p>
          </form>
        </div>
      </div>

      {/* Command palette */}
      <CommandPalette
        open={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onAsk={handleAsk}
        focusComposer={() => textareaRef.current?.focus()}
      />

      {/* Global drag & drop overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-cream-50/85 backdrop-blur-sm pointer-events-none animate-fade-in">
          <div className="flex flex-col items-center px-10 py-12 rounded-3xl border-2 border-dashed border-clay/60 bg-surface/80 shadow-soft">
            <div className="w-12 h-12 rounded-2xl bg-clay-soft flex items-center justify-center mb-3">
              <UploadCloud className="w-5 h-5 text-clay-dark" />
            </div>
            <p className="font-display text-lg font-semibold text-ink">Drop to upload</p>
            <p className="text-xs text-ink-muted mt-1">
              PDF, TXT, Markdown, HTML, DOCX · up to 25 MB
            </p>
          </div>
        </div>
      )}

      {/* Modals & Notifications */}
      <DocumentUploadModal />
      <ToastContainer />
    </div>
  );
};
