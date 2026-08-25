import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, RotateCcw, HelpCircle, X } from 'lucide-react';

export type ConfirmVariant = 'danger' | 'warning' | 'info';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  variant = 'warning',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return <Trash2 className="w-4 h-4 text-[#991b1b]" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#b45309]" />;
      case 'info':
        return <RotateCcw className="w-4 h-4 text-[#ad5a2d]" />;
      default:
        return <HelpCircle className="w-4 h-4 text-[#ad5a2d]" />;
    }
  };

  const getBadgeStyle = () => {
    switch (variant) {
      case 'danger':
        return 'bg-red-50 border-red-200/80 text-[#991b1b]';
      case 'warning':
        return 'bg-amber-50 border-amber-200/80 text-[#b45309]';
      case 'info':
        return 'bg-[#ede7dc] border-[#ded7ca] text-[#ad5a2d]';
      default:
        return 'bg-[#ede7dc] border-[#ded7ca] text-[#ad5a2d]';
    }
  };

  const getConfirmButtonClasses = () => {
    if (variant === 'danger') {
      return 'bg-[#991b1b] hover:bg-[#7f1d1d] active:bg-[#6b1717] text-white shadow-xs';
    }
    return 'bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] shadow-xs';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#faf8f5] border border-[#d8d0c0] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2.5">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${getBadgeStyle()}`}>
              {getIcon()}
            </div>
            <h3 className="font-bold text-sm text-[#1c1917] tracking-tight">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 text-xs text-[#57534e] leading-relaxed">
          <p className="bg-[#f5f1e8]/60 p-3.5 rounded-xl border border-[#ebe5d8]">
            {message}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#f5f1e8] border-t border-[#e7e1d5] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium text-[#57534e] hover:text-[#1c1917] bg-[#ede7dc] hover:bg-[#ded7ca] border border-[#ded7ca] rounded-xl transition-all cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${getConfirmButtonClasses()}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
