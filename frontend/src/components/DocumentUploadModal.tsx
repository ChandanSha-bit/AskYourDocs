import React, { useState, useRef, useEffect } from 'react';
import { useChatContext } from '../context/ChatContext';
import { useUpload } from '../hooks/useUpload';
import { UploadCloud, FileText, X, Loader2 } from 'lucide-react';

export const DocumentUploadModal: React.FC = () => {
  const {
    isUploadModalOpen,
    setIsUploadModalOpen,
    pendingUploadFiles,
    setPendingUploadFiles,
  } = useChatContext();
  const { isUploading, uploadProgress, indexingStatus, handleUpload } = useUpload();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pick up files dropped anywhere on the page (global drag & drop)
  useEffect(() => {
    if (isUploadModalOpen && pendingUploadFiles && pendingUploadFiles.length > 0) {
      setSelectedFiles(pendingUploadFiles);
      setPendingUploadFiles(null);
    }
  }, [isUploadModalOpen, pendingUploadFiles, setPendingUploadFiles]);

  // Close with Escape while not uploading
  useEffect(() => {
    if (!isUploadModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUploading) setIsUploadModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUploadModalOpen, isUploading, setIsUploadModalOpen]);

  // Reset selection after the modal closes
  useEffect(() => {
    if (!isUploadModalOpen) setSelectedFiles([]);
  }, [isUploadModalOpen]);

  if (!isUploadModalOpen) return null;

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const startUpload = () => {
    if (selectedFiles.length > 0) {
      handleUpload(selectedFiles);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/25 backdrop-blur-sm animate-fade-in"
      onClick={() => !isUploading && setIsUploadModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Upload documents"
    >
      <div
        className="bg-surface border border-cream-300 rounded-2xl max-w-lg w-full shadow-soft overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-cream-200 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-clay-soft text-clay-dark flex items-center justify-center shrink-0">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-ink text-base">Upload documents</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                PDF, TXT, Markdown, HTML, DOCX · up to 25 MB each
              </p>
            </div>
          </div>
          <button
            onClick={() => !isUploading && setIsUploadModalOpen(false)}
            className="p-1.5 text-ink-muted hover:text-ink hover:bg-cream-100 rounded-lg transition-colors disabled:opacity-40"
            disabled={isUploading}
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Upload Body */}
        <div className="p-6 space-y-4">
          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
              isDragOver
                ? 'border-clay bg-clay-soft/60 scale-[0.99]'
                : 'border-cream-300 bg-cream-50 hover:border-cream-400 hover:bg-cream-100/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.txt,.md,.markdown,.html,.htm,.docx"
              onChange={onFileSelect}
              onClick={(e) => e.stopPropagation()}
              className="hidden"
            />
            <div className="w-11 h-11 rounded-xl bg-surface border border-cream-300 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-5 h-5 text-clay" />
            </div>
            <p className="text-sm font-medium text-ink">
              Click to browse or drag files here
            </p>
            <p className="text-xs text-ink-muted mt-1">Supports multiple files at once</p>
          </div>

          {/* Selected Files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-[0.12em]">
                Selected files ({selectedFiles.length})
              </span>
              {selectedFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-xs animate-fade-in"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-clay shrink-0" />
                    <span className="text-ink font-medium truncate">{file.name}</span>
                    <span className="text-[10px] text-ink-muted shrink-0">
                      ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                  {!isUploading && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(idx);
                      }}
                      className="p-1 text-ink-muted hover:text-brick transition-colors"
                      title="Remove file"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Progress */}
          {isUploading && (
            <div className="p-4 rounded-xl bg-cream-50 border border-cream-200 space-y-2.5">
              <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
                <span className="flex items-center gap-2 font-medium min-w-0">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-clay shrink-0" />
                  <span className="truncate">{indexingStatus || 'Processing…'}</span>
                </span>
                <span className="tabular-nums text-ink-muted shrink-0">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-cream-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-ink h-full transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-cream-200 bg-cream-50 flex items-center justify-end gap-2">
          <button
            onClick={() => setIsUploadModalOpen(false)}
            className="h-9 px-4 rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:bg-cream-200 transition-colors disabled:opacity-40"
            disabled={isUploading}
          >
            Cancel
          </button>

          <button
            onClick={startUpload}
            disabled={selectedFiles.length === 0 || isUploading}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-ink text-cream-50 text-xs font-medium hover:bg-ink-soft disabled:bg-cream-300 disabled:text-ink-faint transition-colors"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Indexing…</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Start indexing</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
