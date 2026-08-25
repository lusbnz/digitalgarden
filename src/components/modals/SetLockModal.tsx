import React, { useState, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { hashPassword } from '../../lib/crypto';
import { ConfirmModal } from './ConfirmModal';
import { Lock, Unlock, X, AlertCircle, ShieldCheck } from 'lucide-react';

interface SetLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: NoteDocument;
  onUpdateLock: (isLocked: boolean, passwordHash?: string, newContent?: string) => Promise<void>;
  onLockNow: () => void;
}

export const SetLockModal: React.FC<SetLockModalProps> = ({
  isOpen,
  onClose,
  note,
  onUpdateLock,
  onLockNow,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [isConfirmRemoveOpen, setIsConfirmRemoveOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape' && !isConfirmRemoveOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirmRemoveOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setPassword('');
      setConfirmPassword('');
      setError(null);
      setIsConfirmRemoveOpen(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isLocked = !!note.isLocked;

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const pHash = await hashPassword(password);
      await onUpdateLock(true, pHash, undefined);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Không thể thiết lập mật khẩu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteRemoveLock = async () => {
    setIsLoading(true);
    try {
      await onUpdateLock(false, undefined, undefined);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Không thể hủy khóa');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/35 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-[#faf8f5] border border-[#dcd4c6] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              {isLocked ? <ShieldCheck className="w-3.5 h-3.5 text-[#e5a982]" /> : <Lock className="w-3.5 h-3.5 text-[#e5a982]" />}
            </div>
            <h3 className="font-semibold text-sm text-[#1c1917]">
              {isLocked ? 'Cài đặt Khóa Ghi chú' : 'Đặt Mật khẩu cho Ghi chú'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 text-xs">
          {isLocked ? (
            <div className="space-y-4">
              <p className="text-[#78716c] leading-relaxed">
                Ghi chú này đang được bảo vệ bằng mật khẩu. Bạn có thể khóa ngay lập tức hoặc gỡ bỏ mật khẩu.
              </p>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onLockNow();
                    onClose();
                  }}
                  className="w-full py-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-xl font-medium transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#e5a982]" />
                  <span>Khóa Ghi chú ngay</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setIsConfirmRemoveOpen(true)}
                  className="w-full py-2 bg-[#ede7dc] hover:bg-[#ded7ca] text-[#991b1b] border border-[#ded7ca] rounded-xl font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Unlock className="w-3.5 h-3.5 text-[#991b1b]" />
                  <span>Gỡ bỏ Mật khẩu bảo vệ</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSetPassword} className="space-y-3.5">
              <p className="text-[#78716c] leading-relaxed">
                Yêu cầu mật khẩu mỗi khi mở để xem hoặc chỉnh sửa ghi chú này.
              </p>

              <div>
                <label className="block font-medium text-[#1c1917] mb-1">Mật khẩu mới</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-lg p-2 text-xs text-[#2c2824]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#1c1917] mb-1">Xác nhận mật khẩu</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Xác nhận lại mật khẩu..."
                  className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-lg p-2 text-xs text-[#2c2824]"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 text-red-800 border border-red-200 rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-xl font-medium transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? 'Đang lưu...' : 'Lưu & Khóa Ghi chú'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmRemoveOpen}
        onClose={() => setIsConfirmRemoveOpen(false)}
        onConfirm={handleExecuteRemoveLock}
        title="Gỡ bỏ mật khẩu bảo vệ?"
        message="Bạn có chắc muốn hủy bỏ mật khẩu bảo vệ của ghi chú này? Sau khi gỡ, ghi chú sẽ có thể đọc và chỉnh sửa trực tiếp."
        confirmText="Gỡ bỏ mật khẩu"
        cancelText="Hủy"
        variant="warning"
      />
    </div>
  );
};
