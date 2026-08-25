import React, { useState, useMemo, useEffect } from 'react';
import type { NoteDocument } from '../../db/schema';
import { useRevisions } from '../../db/hooks';
import { formatRelativeTime } from '../../lib/utils';
import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Typography from '@tiptap/extension-typography';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { common, createLowlight } from 'lowlight';
import { MermaidBlock } from '../editor/MermaidBlock';
import { ConfirmModal } from './ConfirmModal';
import { History, X, RotateCcw, Clock, Eye } from 'lucide-react';

const lowlight = createLowlight(common);

interface RevisionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: NoteDocument;
  onRollback: (content: string, title?: string) => Promise<void>;
}

// Read-only formatted preview renderer
const SnapshotViewer: React.FC<{ content: string }> = ({ content }) => {
  const parsedContent = useMemo(() => {
    try {
      return JSON.parse(content);
    } catch {
      return content || '<p></p>';
    }
  }, [content]);

  const editor = useEditor(
    {
      editable: false,
      content: parsedContent,
      extensions: [
        StarterKit.configure({
          codeBlock: false,
          heading: {
            levels: [1, 2, 3],
          },
        }),
        CodeBlockLowlight.extend({
          addNodeView() {
            return ReactNodeViewRenderer(MermaidBlock);
          },
        }).configure({
          lowlight,
          defaultLanguage: 'typescript',
        }),
        Table.configure({ resizable: false }),
        TableRow,
        TableHeader,
        TableCell,
        Link.configure({ openOnClick: false }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Image.configure({ inline: false, allowBase64: true }),
        Typography,
      ],
      editorProps: {
        attributes: {
          class:
            'prose prose-stone max-w-none focus:outline-none min-h-[300px] text-sm text-[#2c2824] leading-relaxed',
        },
      },
    },
    [content]
  );

  return (
    <div className="flex-1 p-6 sm:p-8 overflow-y-auto bg-[#faf8f5]">
      <EditorContent editor={editor} />
    </div>
  );
};

export const RevisionHistoryModal: React.FC<RevisionHistoryModalProps> = ({
  isOpen,
  onClose,
  note,
  onRollback,
}) => {
  const revisions = useRevisions(note.id);
  const [selectedRevisionId, setSelectedRevisionId] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isConfirmRollbackOpen, setIsConfirmRollbackOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape' && !isConfirmRollbackOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirmRollbackOpen, onClose]);

  if (!isOpen) return null;

  const selectedRev = revisions.find((r) => r.id === selectedRevisionId) || revisions[0];

  const handleExecuteRestore = async () => {
    if (!selectedRev) return;
    setIsRestoring(true);
    await onRollback(selectedRev.content, selectedRev.title);
    setIsRestoring(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1c1917]/35 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[82vh] bg-[#faf8f5] border border-[#dcd4c6] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              <History className="w-3.5 h-3.5 text-[#e5a982]" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-[#1c1917] leading-none">
                Revision History & Rollback
              </h3>
              <p className="text-[10px] text-[#8c827a] mt-0.5 font-mono">
                {revisions.length} saved snapshot(s)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body: Sidebar list of versions + Formatted Preview */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Snapshots list */}
          <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-[#e7e1d5] bg-[#f5f1e8] p-2.5 overflow-y-auto max-h-44 md:max-h-none shrink-0">
            <div className="px-2 py-1 text-[10px] font-semibold text-[#8c827a] uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Eye className="w-3 h-3 text-[#ad5a2d]" />
              <span>Snapshots</span>
            </div>

            {revisions.length > 0 ? (
              <div className="flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible">
                {revisions.map((rev) => (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => setSelectedRevisionId(rev.id)}
                    className={`min-w-[140px] md:min-w-0 md:w-full p-2.5 rounded-xl text-left transition-colors cursor-pointer shrink-0 ${
                      (selectedRevisionId === rev.id || (!selectedRevisionId && rev === revisions[0]))
                        ? 'bg-[#ded7c9] text-[#1c1917] font-medium border border-[#cfc6b5] shadow-2xs'
                        : 'text-[#44403c] hover:bg-[#ede7dc]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs text-[#1c1917] font-semibold">
                      <Clock className="w-3 h-3 text-[#ad5a2d]" />
                      <span>
                        {new Date(rev.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#8c827a] mt-0.5 font-mono">
                      {formatRelativeTime(rev.createdAt)}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-[#8c827a]">
                <p>No previous snapshots yet.</p>
              </div>
            )}
          </div>

          {/* Formatted Preview Panel */}
          <div className="flex-1 flex flex-col bg-[#faf8f5] overflow-hidden min-h-0">
            {selectedRev ? (
              <>
                <div className="px-4 sm:px-6 py-3 border-b border-[#e7e1d5] bg-[#f5f1e8] flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-[#1c1917] leading-tight">
                      {selectedRev.title}
                    </h4>
                    <span className="text-[10px] sm:text-[11px] text-[#8c827a] font-mono">
                      Snapshot from {new Date(selectedRev.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isRestoring}
                    onClick={() => setIsConfirmRollbackOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] rounded-xl text-xs font-semibold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#e5a982]" />
                    <span>{isRestoring ? 'Restoring...' : 'Rollback'}</span>
                  </button>
                </div>

                {/* Pixel-perfect Rich Text & Code Preview */}
                <SnapshotViewer key={selectedRev.id} content={selectedRev.content} />
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-[#8c827a]">
                Select a snapshot to preview
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmRollbackOpen}
        onClose={() => setIsConfirmRollbackOpen(false)}
        onConfirm={handleExecuteRestore}
        title="Khôi phục phiên bản này?"
        message={`Bạn có chắc muốn khôi phục ghi chú về bản snapshot lúc ${selectedRev ? new Date(selectedRev.createdAt).toLocaleString() : ''}? Bản ghi chú hiện tại sẽ được cập nhật.`}
        confirmText="Khôi phục ngay"
        cancelText="Hủy"
        variant="info"
      />
    </div>
  );
};
