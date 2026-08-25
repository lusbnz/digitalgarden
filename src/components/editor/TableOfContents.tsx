import React, { useEffect, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { ListCollapse, X, AlignLeft } from 'lucide-react';

interface HeadingItem {
  id: string;
  text: string;
  level: number;
  pos: number;
}

interface TableOfContentsProps {
  editor: Editor | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  editor,
  isOpen,
  onClose,
}) => {
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [activePos, setActivePos] = useState<number | null>(null);

  useEffect(() => {
    if (!editor) return;

    const updateHeadings = () => {
      const items: HeadingItem[] = [];
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === 'heading') {
          const text = node.textContent;
          if (text.trim()) {
            items.push({
              id: `heading-${pos}`,
              text,
              level: node.attrs.level,
              pos,
            });
          }
        }
      });
      setHeadings(items);
    };

    updateHeadings();
    editor.on('update', updateHeadings);
    return () => {
      editor.off('update', updateHeadings);
    };
  }, [editor]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scrollToHeading = (pos: number) => {
    if (!editor) return;
    setActivePos(pos);

    try {
      let targetEl: HTMLElement | null = null;
      const dom = editor.view.nodeDOM(pos);
      if (dom instanceof HTMLElement) {
        targetEl = dom;
      } else {
        const domAtPos = editor.view.domAtPos(pos);
        if (domAtPos && domAtPos.node) {
          targetEl = (domAtPos.node instanceof HTMLElement
            ? domAtPos.node
            : domAtPos.node.parentElement) as HTMLElement;
        }
      }

      if (targetEl) {
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'nearest',
        });

        // Flash highlight animation
        targetEl.classList.remove('heading-focus-highlight');
        void targetEl.offsetWidth; // trigger reflow
        targetEl.classList.add('heading-focus-highlight');
        setTimeout(() => {
          targetEl?.classList.remove('heading-focus-highlight');
        }, 1200);
      } else {
        editor.commands.focus(pos);
      }
    } catch {
      editor.commands.focus(pos);
    }
  };

  return (
    <aside className="w-64 border-l border-[#e7e1d5] bg-[#faf8f5] flex flex-col h-full shrink-0 select-none z-10 animate-in slide-in-from-right-4 duration-200">
      {/* Header */}
      <div className="p-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
        <div className="flex items-center gap-2">
          <ListCollapse className="w-4 h-4 text-[#c26d41]" />
          <h3 className="font-bold text-xs text-[#1c1917] tracking-tight uppercase">Mục lục (Outline)</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ede7dc] rounded-md transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Headings List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {headings.length > 0 ? (
          headings.map((item, index) => {
            const isActive = activePos === item.pos;
            return (
              <button
                key={`${item.id}-${index}`}
                type="button"
                onClick={() => scrollToHeading(item.pos)}
                className={`w-full text-left rounded-xl py-1.5 px-2.5 transition-all duration-150 cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#ded7c9] text-[#1c1917] font-semibold border border-[#cfc6b5] shadow-2xs'
                    : 'hover:bg-[#ede7dc] text-[#57534e]'
                } ${
                  item.level === 1
                    ? 'font-bold text-xs text-[#1c1917]'
                    : item.level === 2
                    ? 'font-medium text-xs pl-4'
                    : 'text-[11px] pl-6 text-[#78716c]'
                }`}
              >
                <span className="text-[10px] text-[#c26d41] font-mono shrink-0">H{item.level}</span>
                <span className="truncate flex-1 leading-snug">{item.text}</span>
              </button>
            );
          })
        ) : (
          <div className="p-4 text-center text-xs text-[#a8a29e] space-y-1.5">
            <AlignLeft className="w-6 h-6 mx-auto text-[#ded7cb]" />
            <p className="italic">Chưa có tiêu đề Heading trong ghi chú này.</p>
            <p className="text-[10px]">Gõ # Heading 1 hoặc ## Heading 2 để tạo mục lục.</p>
          </div>
        )}
      </div>
    </aside>
  );
};
