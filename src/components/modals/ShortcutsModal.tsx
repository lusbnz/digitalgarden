import React, { useEffect } from 'react';
import { X, Command, Sparkles } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shortcutSections = [
    {
      title: 'General & Navigation',
      items: [
        { key: '⌘ + N', desc: 'Create new note' },
        { key: '⌘ + \\', desc: 'Toggle sidebar' },
        { key: '⌘ + ⌥ + \\', desc: 'Toggle Split View (2 files)' },
        { key: '⌘ + /', desc: 'Open shortcuts guide' },
        { key: 'Esc', desc: 'Close dialogs / popovers' },
      ],
    },
    {
      title: 'Markdown & Wiki Linking',
      items: [
        { key: '[[', desc: 'Autocomplete wiki link to another note' },
        { key: '# + Space', desc: 'Heading 1' },
        { key: '## + Space', desc: 'Heading 2' },
        { key: '### + Space', desc: 'Heading 3' },
        { key: '``` + Enter', desc: 'Code block with syntax highlighting' },
        { key: '> + Space', desc: 'Blockquote' },
        { key: '- + Space', desc: 'Bullet list' },
        { key: '1. + Space', desc: 'Numbered list' },
        { key: '[ ] + Space', desc: 'Task / Checkbox list' },
        { key: '---', desc: 'Horizontal divider' },
      ],
    },
    {
      title: 'Formatting (Selection)',
      items: [
        { key: '⌘ + B', desc: 'Bold text' },
        { key: '⌘ + I', desc: 'Italic text' },
        { key: '⌘ + E', desc: 'Inline code' },
        { key: '⌘ + ⇧ + X', desc: 'Strikethrough' },
        { key: '⌘ + Z', desc: 'Undo' },
        { key: '⌘ + ⇧ + Z', desc: 'Redo' },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/30 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="w-full max-w-xl bg-[#faf8f5] border border-[#dcd5c7] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              <Command className="w-3.5 h-3.5 text-[#e5a982]" />
            </div>
            <h3 className="font-semibold text-sm text-[#1c1917]">
              Keyboard Shortcuts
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

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-6">
          {shortcutSections.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-xs font-semibold text-[#8c827a] uppercase tracking-wider mb-2.5">
                {section.title}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {section.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#f5f1e8] border border-[#e7e1d5] text-xs"
                  >
                    <span className="text-[#57534e] truncate pr-2">{item.desc}</span>
                    <kbd className="shrink-0 font-mono text-[11px] bg-[#ede7dc] text-[#1c1917] px-1.5 py-0.5 rounded border border-[#dfd7c8] shadow-2xs font-medium">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#e7e1d5] bg-[#f5f1e8] text-xs text-[#8c827a] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#ad5a2d]" />
            <span>Digital Garden Wiki</span>
          </div>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};
