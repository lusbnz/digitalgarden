import React, { useState, useRef, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import {
  exportNoteAsMarkdown,
  exportNoteAsHTML,
  exportNoteAsText,
  exportNoteAsJSON,
  printNoteAsPDF,
} from '../../lib/exportUtils';
import {
  Download,
  FileCode,
  Globe,
  FileText,
  FileJson,
  Printer,
  ChevronDown,
} from 'lucide-react';

interface ExportMenuProps {
  note: NoteDocument;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({ note }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const exportOptions = [
    {
      label: 'Markdown (.md)',
      desc: 'Standard markdown format',
      icon: FileCode,
      action: () => exportNoteAsMarkdown(note),
    },
    {
      label: 'HTML Document (.html)',
      desc: 'Styled standalone web page',
      icon: Globe,
      action: () => exportNoteAsHTML(note),
    },
    {
      label: 'Plain Text (.txt)',
      desc: 'Raw unformatted text',
      icon: FileText,
      action: () => exportNoteAsText(note),
    },
    {
      label: 'Raw JSON (.json)',
      desc: 'TipTap document schema',
      icon: FileJson,
      action: () => exportNoteAsJSON(note),
    },
    {
      label: 'Print / PDF (.pdf)',
      desc: 'Browser print dialog',
      icon: Printer,
      action: () => printNoteAsPDF(),
    },
  ];

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#78716c] hover:text-[#1c1917] bg-[#eae4d8] hover:bg-[#ded7c9] rounded-lg transition-colors border border-[#ded7ca] cursor-pointer"
        title="Export Note"
      >
        <Download className="w-3.5 h-3.5 text-[#ad5a2d]" />
        <span>Export</span>
        <ChevronDown className="w-3 h-3 text-[#8c827a]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-8 z-30 w-56 bg-[#faf8f5] border border-[#ded7ca] rounded-xl shadow-xl p-1.5 text-xs text-[#2c2824] animate-in fade-in zoom-in-95 duration-100">
          <div className="px-2.5 py-1.5 text-[10px] font-semibold text-[#8c827a] uppercase tracking-wider border-b border-[#eee8dc] mb-1">
            Export Format
          </div>

          {exportOptions.map((opt, idx) => {
            const Icon = opt.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  opt.action();
                  setIsOpen(false);
                }}
                className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#ede7dc] transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 text-[#ad5a2d] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#1c1917] leading-tight">{opt.label}</p>
                  <p className="text-[10px] text-[#8c827a] leading-tight mt-0.5">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
