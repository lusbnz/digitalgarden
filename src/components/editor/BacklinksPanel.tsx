import React, { useState } from 'react';
import type { NoteDocument } from '../../db/schema';
import { useBacklinks } from '../../db/hooks';
import { formatRelativeTime } from '../../lib/utils';
import { Link2, ChevronRight, FileText } from 'lucide-react';

interface BacklinksPanelProps {
  note: NoteDocument;
  onSelectNote: (id: string) => void;
}

export const BacklinksPanel: React.FC<BacklinksPanelProps> = ({ note, onSelectNote }) => {
  const backlinks = useBacklinks(note.id, note.title);
  const [isOpen, setIsOpen] = useState(true);

  if (backlinks.length === 0) {
    return null;
  }

  return (
    <div className="w-full mt-10 mb-6 border-t border-[#e7e1d5] pt-6">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 text-xs font-semibold text-[#8c827a] uppercase tracking-wider hover:text-[#1c1917] transition-colors cursor-pointer mb-3"
      >
        <Link2 className="w-3.5 h-3.5 text-[#ad5a2d]" />
        <span>Linked References ({backlinks.length})</span>
        <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </button>

      {isOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {backlinks.map((refNote) => (
            <div
              key={refNote.id}
              onClick={() => onSelectNote(refNote.id)}
              className="p-3 bg-[#f5f1e8] hover:bg-[#ede7dc] border border-[#ded7ca] rounded-xl transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#ad5a2d] shrink-0" />
                <span className="font-medium text-xs text-[#1c1917] truncate group-hover:text-[#ad5a2d]">
                  {refNote.title || 'Untitled Note'}
                </span>
              </div>
              <p className="text-[11px] text-[#8c827a] mt-1 font-mono">
                Updated {formatRelativeTime(refNote.updatedAt)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
