import React from 'react';
import { useChatContext } from '../context/ChatContext';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const TOAST_STYLES = {
  success: { icon: CheckCircle2, iconClass: 'text-sage', barClass: 'bg-sage' },
  error: { icon: XCircle, iconClass: 'text-brick', barClass: 'bg-brick' },
  warning: { icon: AlertTriangle, iconClass: 'text-honey', barClass: 'bg-honey' },
  info: { icon: Info, iconClass: 'text-clay', barClass: 'bg-clay' },
} as const;

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useChatContext();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            className="relative flex items-start gap-3 p-4 pr-10 rounded-xl bg-surface border border-cream-300 shadow-soft animate-fade-in overflow-hidden"
          >
            <span className={`absolute left-0 top-0 bottom-0 w-0.5 ${style.barClass}`} />
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconClass}`} />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-ink">{toast.title}</h4>
              <p className="text-xs text-ink-soft mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="absolute right-2.5 top-3 p-1 rounded-md text-ink-muted hover:text-ink hover:bg-cream-100 transition-colors"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
