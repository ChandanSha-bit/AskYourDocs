import React from 'react';
import { useChatContext } from '../context/ChatContext';
import { UploadCloud, RefreshCw, Menu, Search, Moon, Sun } from 'lucide-react';

interface HeaderProps {
  onOpenSidebar: () => void;
  onOpenPalette: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSidebar, onOpenPalette }) => {
  const { health, refreshHealth, setIsUploadModalOpen, clearChatHistory, theme, toggleTheme } =
    useChatContext();

  const isHealthy = health?.status === 'healthy' || health?.status === 'ok';
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  return (
    <header className="h-14 shrink-0 bg-cream-50/80 border-b border-cream-300 px-3 md:px-8 flex items-center justify-between gap-2 backdrop-blur-md z-10">
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          onClick={onOpenSidebar}
          className="md:hidden p-2 rounded-lg text-ink-soft hover:text-ink hover:bg-cream-200 transition-colors shrink-0"
          title="Open sidebar"
          aria-label="Open sidebar"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 h-8 px-3 rounded-full bg-surface border border-cream-300 text-xs min-w-0">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${isHealthy ? 'bg-sage' : 'bg-honey'}`}
          />
          <span className="text-ink-soft font-medium truncate max-w-[110px] sm:max-w-[240px]">
            {health?.config?.groqModel || 'llama-3.3-70b-versatile'}
          </span>
          <span className="text-ink-faint hidden lg:inline">·</span>
          <span className="text-ink-muted hidden lg:inline">{isHealthy ? 'Ready' : 'Degraded'}</span>
        </div>

        <button
          onClick={() => refreshHealth()}
          className="hidden sm:inline-flex p-2 rounded-full text-ink-muted hover:text-ink hover:bg-cream-200 transition-colors shrink-0"
          title="Refresh backend status"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={toggleTheme}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-cream-300 text-ink-muted hover:text-ink hover:border-cream-400 transition-colors shrink-0"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 animate-fade-in" />
          ) : (
            <Moon className="w-3.5 h-3.5 animate-fade-in" />
          )}
        </button>

        <button
          onClick={onOpenPalette}
          className="inline-flex items-center gap-2 h-8 px-2.5 sm:px-3 rounded-full bg-surface border border-cream-300 text-xs text-ink-muted hover:text-ink hover:border-cream-400 transition-colors"
          title="Search & commands"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Commands</span>
          <kbd className="kbd hidden sm:inline-flex">{modKey} K</kbd>
        </button>

        <button
          onClick={clearChatHistory}
          className="hidden sm:inline-flex items-center h-8 px-3 rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:bg-cream-200 transition-colors"
        >
          Clear chat
        </button>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-ink text-cream-50 text-xs font-medium hover:bg-ink-soft transition-colors"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Upload</span>
        </button>
      </div>
    </header>
  );
};
