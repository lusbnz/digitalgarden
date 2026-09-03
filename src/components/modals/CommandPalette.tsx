import React, { useState, useEffect, useRef } from 'react';
import type { NoteDocument } from '../../db/schema';
import { NOTE_TEMPLATES } from '../../lib/templates';
import {
  Search,
  Plus,
  Upload,
  Cloud,
  PanelLeft,
  FileText,
  LayoutTemplate,
  CornerDownLeft,
  Columns2,
} from 'lucide-react';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  notes: NoteDocument[];
  onSelectNote: (id: string) => void;
  onCreateNote: (initialTitle?: string, folderId?: string | null, tags?: string[], initialContentJson?: string) => void;
  onOpenImport: () => void;
  onOpenSync: () => void;
  onToggleSidebar: () => void;
  onToggleSplit?: () => void;
  isSplitActive?: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  notes,
  onSelectNote,
  onCreateNote,
  onOpenImport,
  onOpenSync,
  onToggleSidebar,
  onToggleSplit,
  isSplitActive = false,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const trimmedQuery = query.trim();

  // Quick creation items based on query
  const createItems = trimmedQuery
    ? [
        {
          id: `create-direct-${trimmedQuery}`,
          title: `Tạo Ghi chú mới: "${trimmedQuery}"`,
          category: 'Tạo nhanh (Quick Create)',
          icon: Plus,
          isHighlight: true,
          run: () => {
            onCreateNote(trimmedQuery, null);
            onClose();
          },
        },
        ...NOTE_TEMPLATES.filter((t) => t.id !== 'blank').map((tmpl) => ({
          id: `create-tmpl-${tmpl.id}-${trimmedQuery}`,
          title: `${tmpl.icon} Tạo ${tmpl.name}: "${trimmedQuery}"`,
          category: 'Mẫu có sẵn (Templates)',
          icon: LayoutTemplate,
          isHighlight: false,
          run: () => {
            onCreateNote(trimmedQuery, null, tmpl.tags, tmpl.contentJson);
            onClose();
          },
        })),
      ]
    : [
        {
          id: 'action-new-blank',
          title: 'Tạo Ghi chú mới (Trang trắng)',
          category: 'Tác vụ',
          icon: Plus,
          isHighlight: false,
          run: () => {
            onCreateNote();
            onClose();
          },
        },
      ];

  // Standard Actions
  const standardActions = [
    {
      id: 'action-import',
      title: 'Import Markdown Files (.md)',
      category: 'Tác vụ',
      icon: Upload,
      isHighlight: false,
      run: () => {
        onOpenImport();
        onClose();
      },
    },
    {
      id: 'action-sync',
      title: 'GitHub Gist Cloud Sync',
      category: 'Tác vụ',
      icon: Cloud,
      isHighlight: false,
      run: () => {
        onOpenSync();
        onClose();
      },
    },
    {
      id: 'action-sidebar',
      title: 'Ẩn / Hiện Sidebar (Cmd+\\)',
      category: 'Tác vụ',
      icon: PanelLeft,
      isHighlight: false,
      run: () => {
        onToggleSidebar();
        onClose();
      },
    },
    ...(onToggleSplit
      ? [
          {
            id: 'action-split-view',
            title: isSplitActive
              ? 'Đóng chế độ xem 2 file (Split View)'
              : 'Xem 2 file cùng lúc (Split View Trái - Phải) (Cmd+Alt+\\)',
            category: 'Tác vụ',
            icon: Columns2,
            isHighlight: false,
            run: () => {
              onToggleSplit();
              onClose();
            },
          },
        ]
      : []),
  ];

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
    (n.tags && n.tags.some((t) => t.toLowerCase().includes(trimmedQuery.toLowerCase())))
  );

  const filteredStandardActions = standardActions.filter((a) =>
    a.title.toLowerCase().includes(trimmedQuery.toLowerCase())
  );

  const combinedItems = [
    ...createItems,
    ...filteredNotes.map((n) => ({
      id: `note-${n.id}`,
      title: n.title || 'Untitled Note',
      category: 'Ghi chú (Notes)',
      icon: FileText,
      isHighlight: false,
      run: () => {
        onSelectNote(n.id);
        onClose();
      },
    })),
    ...filteredStandardActions,
  ];

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? combinedItems.length - 1 : prev - 1
      );
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev >= combinedItems.length - 1 ? 0 : prev + 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (combinedItems[selectedIndex]) {
        combinedItems[selectedIndex].run();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-[#1c1917]/40 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#faf8f5] border border-[#d8d0c0] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh] animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e7e1d5] bg-[#faf8f5]">
          <Search className="w-4 h-4 text-[#ad5a2d] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tìm kiếm ghi chú, gõ tiêu đề để tạo nhanh hoặc chọn mẫu..."
            className="w-full bg-transparent text-sm text-[#1c1917] placeholder-[#a8a29e] focus:outline-none"
          />
          <kbd className="text-[10px] bg-[#ede7dc] px-1.5 py-0.5 rounded border border-[#ded7ca] text-[#78716c] font-mono shrink-0">
            Esc
          </kbd>
        </div>

        {/* Results list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {combinedItems.length > 0 ? (
            combinedItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = selectedIndex === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#ded7c9] text-[#1c1917] font-medium shadow-2xs'
                      : 'text-[#44403c] hover:bg-[#ede7dc]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.isHighlight ? 'text-[#ad5a2d]' : 'text-[#8c827a]'
                      }`}
                    />
                    <span className="truncate text-xs sm:text-sm">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-[10px] text-[#8c827a] font-mono uppercase tracking-wider hidden sm:inline">
                      {item.category}
                    </span>
                    {isSelected && (
                      <CornerDownLeft className="w-3.5 h-3.5 text-[#ad5a2d]" />
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-[#8c827a] space-y-1">
              <p className="font-medium text-[#1c1917]">Không tìm thấy kết quả phù hợp</p>
              <p>Nhấn phím Enter để tạo ngay ghi chú mới với tên này.</p>
            </div>
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2 bg-[#f5f1e8] border-t border-[#e7e1d5] flex items-center justify-between text-[11px] text-[#8c827a]">
          <div className="flex items-center gap-3">
            <span>↑↓ di chuyển</span>
            <span>↵ chọn / tạo</span>
          </div>
          <span>Digital Garden Quick Search</span>
        </div>
      </div>
    </div>
  );
};
