import React, { useState, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { extractPlainText, getReadingStats } from '../../lib/utils';
import { tipTapJsonToMarkdown } from '../../lib/markdownSerializer';
import { Copy, Check, BookOpen, Clock, BarChart2, X } from 'lucide-react';
import type { EditorWidth } from './EditorHeader';

interface EditorFooterProps {
  note: NoteDocument;
  contentWidth: EditorWidth;
}

export const EditorFooter: React.FC<EditorFooterProps> = ({ note, contentWidth }) => {
  const [copied, setCopied] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showStatsModal) return;
      if (e.key === 'Escape') {
        setShowStatsModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showStatsModal]);

  const plainText = extractPlainText(note.content);
  const stats = getReadingStats(plainText);

  // Detailed statistics calculations
  const paragraphsCount = plainText.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length || (plainText.trim() ? 1 : 0);
  const charsNoSpaces = plainText.replace(/\s+/g, '').length;
  const speakingMinutes = Math.max(1, Math.ceil(stats.words / 130)); // Average speaking speed: 130 wpm

  const handleCopyNote = async () => {
    const markdownBody = tipTapJsonToMarkdown(note.content);
    const fullMarkdown = `# ${note.title}\n\n${markdownBody}`;

    try {
      await navigator.clipboard.writeText(fullMarkdown);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullMarkdown;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    setTimeout(() => setCopied(false), 2000);
  };

  const widthContainerClass =
    contentWidth === 'full'
      ? 'w-full px-4 sm:px-12'
      : contentWidth === 'wide'
      ? 'w-full max-w-5xl mx-auto px-4 sm:px-8'
      : 'w-full max-w-3xl mx-auto px-4 sm:px-8';

  return (
    <div className="w-full border-t border-[#e7e1d5] bg-[#faf8f5]">
      <div className={`py-2.5 flex items-center justify-between text-xs text-[#8c827a] ${widthContainerClass}`}>
        <div className="flex items-center gap-3">
          {/* Clickable Word Count & Stats Badge */}
          <button
            type="button"
            onClick={() => setShowStatsModal(true)}
            className="flex items-center gap-1.5 hover:text-[#1c1917] hover:bg-[#ede7dc] px-2 py-1 rounded-lg transition-colors cursor-pointer"
            title="Xem thống kê chi tiết bài viết"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#ad5a2d]" />
            <span className="font-medium text-[#57534e]">
              {stats.words} từ · {stats.characters} ký tự
            </span>
          </button>

          <span className="hidden sm:inline-block text-[#ded7ca]">|</span>

          <span className="hidden sm:flex items-center gap-1 text-[#78716c]">
            <Clock className="w-3 h-3 text-[#a8a29e]" />
            <span>~{stats.minutes} phút đọc</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopyNote}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#57534e] hover:text-[#1c1917] hover:bg-[#ede7dc] rounded-lg transition-colors cursor-pointer"
          title="Sao chép toàn bộ nội dung dưới dạng Markdown"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#466b44]" />
              <span className="text-[#466b44] font-medium">Đã sao chép Markdown</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#a8a29e]" />
              <span>Copy Markdown</span>
            </>
          )}
        </button>
      </div>

      {/* Detailed Statistics Modal */}
      {showStatsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/40 backdrop-blur-xs animate-in fade-in duration-100"
          onClick={() => setShowStatsModal(false)}
        >
          <div
            className="w-full max-w-sm bg-[#faf8f5] border border-[#d8d0c0] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#ede7dc] border border-[#ded7ca] flex items-center justify-center text-[#ad5a2d]">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-[#1c1917]">Thống kê chi tiết</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStatsModal(false)}
                className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-[#f5f1e8] p-3 rounded-xl border border-[#ded7ca]/60">
                  <span className="text-[#8c827a] block text-[11px]">Số từ (Words)</span>
                  <span className="text-lg font-bold text-[#1c1917] font-mono">{stats.words}</span>
                </div>
                <div className="bg-[#f5f1e8] p-3 rounded-xl border border-[#ded7ca]/60">
                  <span className="text-[#8c827a] block text-[11px]">Ký tự (Characters)</span>
                  <span className="text-lg font-bold text-[#1c1917] font-mono">{stats.characters}</span>
                </div>
                <div className="bg-[#f5f1e8] p-3 rounded-xl border border-[#ded7ca]/60">
                  <span className="text-[#8c827a] block text-[11px]">Ký tự (không tính dấu cách)</span>
                  <span className="text-base font-bold text-[#1c1917] font-mono">{charsNoSpaces}</span>
                </div>
                <div className="bg-[#f5f1e8] p-3 rounded-xl border border-[#ded7ca]/60">
                  <span className="text-[#8c827a] block text-[11px]">Số đoạn văn</span>
                  <span className="text-base font-bold text-[#1c1917] font-mono">{paragraphsCount}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#ede7dc] space-y-2">
                <div className="flex items-center justify-between text-[#57534e] bg-[#f5f1e8] p-2.5 rounded-xl">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#ad5a2d]" />
                    <span>Thời gian đọc ước tính</span>
                  </span>
                  <span className="font-bold text-[#1c1917] font-mono">~{stats.minutes} phút</span>
                </div>

                <div className="flex items-center justify-between text-[#57534e] bg-[#f5f1e8] p-2.5 rounded-xl">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#ad5a2d]" />
                    <span>Thời gian thuyết trình ước tính</span>
                  </span>
                  <span className="font-bold text-[#1c1917] font-mono">~{speakingMinutes} phút</span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3 bg-[#f5f1e8] border-t border-[#e7e1d5] flex justify-end">
              <button
                type="button"
                onClick={() => setShowStatsModal(false)}
                className="px-4 py-1.5 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-xl text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
