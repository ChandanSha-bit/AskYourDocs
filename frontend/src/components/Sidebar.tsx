import React from 'react';
import { useChatContext } from '../context/ChatContext';
import {
  Plus,
  FileText,
  Trash2,
  UploadCloud,
  Database,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onClose }) => {
  const {
    documents,
    clearDocuments,
    setIsUploadModalOpen,
    clearChatHistory,
    health,
  } = useChatContext();

  const totalChunks = documents.reduce((sum, d) => sum + (d.chunksCount || 0), 0);
  const pineconeConnected =
    health?.services?.pinecone === 'healthy' || health?.services?.pinecone === 'connected';

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/20 backdrop-blur-[2px] md:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex w-72 shrink-0 bg-cream-50 border-r border-cream-300 flex-col h-full select-none transform transition-transform duration-300 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        {/* Brand */}
        <div className="px-5 pt-6 pb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-ink flex items-center justify-center shadow-soft">
              <Sparkles className="w-4 h-4 text-cream-50" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-[15px] text-ink tracking-tight leading-tight">
                RAG Studio
              </h1>
              <p className="text-[11px] text-ink-muted mt-0.5">Groq · LangChain · Pinecone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-cream-200 transition-colors"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="px-4 space-y-2">
          <button
            onClick={() => {
              clearChatHistory();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-ink text-cream-50 text-sm font-medium hover:bg-ink-soft transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New chat</span>
          </button>

          <button
            onClick={() => {
              setIsUploadModalOpen(true);
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-surface text-ink text-sm font-medium border border-cream-300 hover:border-cream-400 hover:bg-cream-100/60 transition-colors"
          >
            <UploadCloud className="w-4 h-4 text-clay" />
            <span>Upload documents</span>
          </button>
        </div>

        {/* Knowledge base */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-clay" /> Knowledge base
            </span>
            <span className="text-[11px] text-ink-muted">
              {documents.length} {documents.length === 1 ? 'doc' : 'docs'}
            </span>
          </div>

          {documents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-cream-400 bg-surface/60 px-4 py-8 text-center">
              <FileText className="w-6 h-6 text-ink-faint mx-auto mb-2" />
              <p className="text-xs font-medium text-ink-soft">No documents yet</p>
              <p className="text-[11px] text-ink-muted mt-1 leading-relaxed">
                Upload PDF, TXT, MD, HTML or DOCX files to start asking questions.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {documents.map((doc, i) => (
                <div
                  key={doc.documentId || i}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface border border-cream-200 hover:border-cream-300 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-clay-soft flex items-center justify-center shrink-0">
                    <FileText className="w-3.5 h-3.5 text-clay-dark" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-ink truncate">{doc.filename}</p>
                    <p className="text-[10px] text-ink-muted mt-0.5">
                      {doc.chunksCount} chunks · {doc.fileType.toUpperCase()}
                    </p>
                  </div>
                  <span className="w-1.5 h-1.5 rounded-full bg-sage shrink-0" />
                </div>
              ))}
              {totalChunks > 0 && (
                <p className="px-1 pt-1.5 text-[11px] text-ink-muted">
                  {totalChunks} chunks indexed in total
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 pb-5 pt-3 border-t border-cream-300 space-y-2">
          <div className="rounded-xl bg-surface border border-cream-200 p-3 space-y-2.5 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-ink-muted shrink-0">
                <Cpu className="w-3 h-3 text-clay" /> Model
              </span>
              <span className="text-ink font-medium truncate">
                {health?.config?.groqModel || 'llama-3.3-70b-versatile'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-ink-muted shrink-0">
                <Layers className="w-3 h-3 text-clay" /> Embedding
              </span>
              <span className="text-ink font-medium">bge-small-en</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-ink-muted shrink-0">
                <ShieldCheck className="w-3 h-3 text-clay" /> Pinecone
              </span>
              <span className="flex items-center gap-1.5 text-ink font-medium">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${pineconeConnected ? 'bg-sage' : 'bg-honey'}`}
                />
                {pineconeConnected ? 'Connected' : 'Local mode'}
              </span>
            </div>
          </div>

          {documents.length > 0 && (
            <button
              onClick={clearDocuments}
              className="w-full flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-medium text-brick hover:bg-brick/5 border border-transparent hover:border-brick/20 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear index</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
