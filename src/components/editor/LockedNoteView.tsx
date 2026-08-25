import React, { useState, useRef, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { verifyPassword, decryptText } from '../../lib/crypto';
import { Lock, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';

interface LockedNoteViewProps {
  note: NoteDocument;
  onUnlock: (noteId: string, decryptedContent?: string) => void;
}

export const LockedNoteView: React.FC<LockedNoteViewProps> = ({ note, onUnlock }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPassword('');
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [note.id]);

  const handleUnlock = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password) {
      setError('Vui lòng nhập mật khẩu');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (note.passwordHash) {
        const isValid = await verifyPassword(password, note.passwordHash);
        if (!isValid) {
          setError('Mật khẩu không chính xác. Vui lòng thử lại.');
          setIsLoading(false);
          return;
        }
      }

      // Check if note.content is encrypted ciphertext (base64 string, not starting with {"type":)
      let decryptedContent: string | undefined = undefined;
      const isEncryptedString =
        !note.content.trim().startsWith('{') && !note.content.trim().startsWith('<');

      if (isEncryptedString) {
        try {
          decryptedContent = await decryptText(note.content.trim(), password);
        } catch {
          // If decryption fails, try to parse
          decryptedContent = undefined;
        }
      }

      onUnlock(note.id, decryptedContent);
    } catch {
      setError('Không thể mở khóa. Mật khẩu không chính xác.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#faf8f5]">
      <div className="w-full max-w-sm bg-[#f5f1e8] border border-[#ded7ca] rounded-2xl p-8 shadow-lg text-center flex flex-col items-center animate-in fade-in zoom-in-95 duration-150">
        <div className="w-14 h-14 rounded-2xl bg-[#2c2824] flex items-center justify-center text-[#faf8f5] mb-5 shadow-sm">
          <Lock className="w-6 h-6 text-[#e5a982]" />
        </div>

        <h3 className="text-lg font-bold text-[#1c1917] tracking-tight mb-1">
          {note.title || 'Ghi chú đã khóa'}
        </h3>
        <p className="text-xs text-[#78716c] mb-6 leading-relaxed">
          Ghi chú này đã được khóa bằng mật khẩu. Vui lòng nhập mật khẩu để xem và chỉnh sửa nội dung.
        </p>

        <form onSubmit={handleUnlock} className="w-full space-y-3">
          <div className="relative">
            <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a29e]" />
            <input
              ref={inputRef}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu mở khóa..."
              className="w-full bg-[#faf8f5] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#1c1917] placeholder-[#a8a29e] shadow-2xs"
            />
          </div>

          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 text-left">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            <span>{isLoading ? 'Đang mở khóa...' : 'Mở khóa Ghi chú'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#e5a982]" />
          </button>
        </form>
      </div>
    </div>
  );
};
