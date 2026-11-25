import React, { useEffect } from 'react';
import { CheckCircle2, X, Sparkles } from 'lucide-react';

export interface ToastData {
  id: string;
  title: string;
  message: string;
  ticketId?: string;
  companyName?: string;
  duration?: number;
}

interface ToastNotificationProps {
  toast: ToastData | null;
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  toast,
  onClose
}) => {
  useEffect(() => {
    if (!toast) return;
    const duration = toast.duration || 6000;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-24 right-6 z-[80] max-w-sm w-[calc(100vw-3rem)] bg-white/95 backdrop-blur-xl border border-[#0055A5]/25 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,85,165,0.22)] p-4 text-[#111111] overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-top-4"
    >
      {/* Left Brand Accent */}
      <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-gradient-to-b from-[#0055A5] via-sky-500 to-emerald-500" />

      <div className="flex items-start gap-3.5 pl-1.5">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5 shadow-2xs">
          <CheckCircle2 className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0055A5] flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>MobiFone Enterprise</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thông báo"
              className="p-1 rounded-full text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2EF] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <h4 className="text-xs font-bold text-[#111111] mt-0.5">
            {toast.title}
          </h4>

          <p className="text-[11px] text-[#6B6B6B] mt-1 leading-relaxed">
            {toast.message}
          </p>

          {toast.ticketId && (
            <div className="mt-2 pt-2 border-t border-[#E7E7E4] flex items-center justify-between text-[11px]">
              <span className="text-[#6B6B6B]">Mã phiếu tiếp nhận:</span>
              <span className="font-mono font-bold text-[#0055A5]">
                {toast.ticketId}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
