import React, { createContext, useContext, useState, useEffect } from 'react';
import { Message, IndexedDocument, HealthStatus, ToastNotification } from '../types/chat';
import { checkHealth, clearVectorIndex } from '../services/api';

export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'rag_theme';

const getInitialTheme = (): Theme => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore storage access errors */
  }
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

interface ChatContextType {
  theme: Theme;
  toggleTheme: () => void;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  documents: IndexedDocument[];
  addDocuments: (newDocs: IndexedDocument[]) => void;
  clearDocuments: () => Promise<void>;
  health: HealthStatus | null;
  refreshHealth: () => Promise<void>;
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;
  clearChatHistory: () => void;
  pendingUploadFiles: File[] | null;
  setPendingUploadFiles: React.Dispatch<React.SetStateAction<File[] | null>>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const DOCUMENTS_STORAGE_KEY = 'rag_indexed_documents';

const loadStoredDocuments = (): IndexedDocument[] => {
  try {
    const saved = localStorage.getItem(DOCUMENTS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<IndexedDocument[]>(loadStoredDocuments);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [pendingUploadFiles, setPendingUploadFiles] = useState<File[] | null>(null);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Keep the <html> element's `dark` class and storage in sync with the theme.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore storage access errors */
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    try {
      localStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(documents));
    } catch {
      /* ignore storage access errors */
    }
  }, [documents]);

  const refreshHealth = async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch (err) {
      console.warn('Backend API health check unreachable:', err);
    }
  };

  useEffect(() => {
    refreshHealth();
    const interval = setInterval(refreshHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const addToast = (toast: Omit<ToastNotification, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addDocuments = (newDocs: IndexedDocument[]) => {
    setDocuments((prev) => [...prev, ...newDocs]);
  };

  const clearDocuments = async () => {
    try {
      await clearVectorIndex();
      setDocuments([]);
      addToast({
        type: 'success',
        title: 'Index Cleared',
        message: 'All vector embeddings removed from Pinecone.',
      });
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Clear Failed',
        message: (error as Error).message,
      });
    }
  };

  const clearChatHistory = () => {
    setMessages([]);
    addToast({
      type: 'info',
      title: 'Chat Reset',
      message: 'Conversation history cleared.',
    });
  };

  return (
    <ChatContext.Provider
      value={{
        theme,
        toggleTheme,
        messages,
        setMessages,
        documents,
        addDocuments,
        clearDocuments,
        health,
        refreshHealth,
        isUploadModalOpen,
        setIsUploadModalOpen,
        toasts,
        addToast,
        removeToast,
        clearChatHistory,
        pendingUploadFiles,
        setPendingUploadFiles,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};
