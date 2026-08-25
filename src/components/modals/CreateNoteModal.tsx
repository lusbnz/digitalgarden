import React, { useState, useEffect, useRef } from 'react';
import type { FolderDocument } from '../../db/schema';
import { NOTE_TEMPLATES, type NoteTemplate } from '../../lib/templates';
import { Plus, X, Check, ChevronDown } from 'lucide-react';

interface CreateNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: FolderDocument[];
  initialFolderId?: string | null;
  onCreateNote: (title: string, folderId: string | null, tags?: string[], initialContentJson?: string) => void;
  onCreateFolder?: (name: string) => Promise<FolderDocument>;
}

export const CreateNoteModal: React.FC<CreateNoteModalProps> = ({
  isOpen,
  onClose,
  folders,
  initialFolderId = null,
  onCreateNote,
  onCreateFolder,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<NoteTemplate>(NOTE_TEMPLATES[0]);
  const [title, setTitle] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(initialFolderId);
  const [tagsInput, setTagsInput] = useState('');
  const [isCreatingNewFolder, setIsCreatingNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (isOpen) {
      setSelectedTemplate(NOTE_TEMPLATES[0]);
      setTitle('');
      setSelectedFolderId(initialFolderId);
      setTagsInput('');
      setIsCreatingNewFolder(false);
      setNewFolderName('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, initialFolderId]);

  if (!isOpen) return null;

  const handleSelectTemplate = (template: NoteTemplate) => {
    setSelectedTemplate(template);
    if (!title || NOTE_TEMPLATES.some((t) => t.defaultTitle === title || title === 'Untitled Note')) {
      setTitle(template.defaultTitle);
    }
    if (template.tags.length > 0) {
      setTagsInput(template.tags.join(', '));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let targetFolderId = selectedFolderId;

    if (isCreatingNewFolder && newFolderName.trim() && onCreateFolder) {
      const created = await onCreateFolder(newFolderName.trim());
      targetFolderId = created.id;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onCreateNote(
      title.trim() || selectedTemplate.defaultTitle,
      targetFolderId,
      tags,
      selectedTemplate.contentJson
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/40 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#faf8f5] border border-[#d8d0c0] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-100 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              <Plus className="w-3.5 h-3.5 text-[#e5a982]" />
            </div>
            <h3 className="font-bold text-sm text-[#1c1917]">Tạo Ghi chú mới</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#ede7dc] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4.5 text-xs overflow-y-auto">
          {/* Template Selection */}
          <div>
            <label className="block font-semibold text-[#1c1917] mb-2 text-xs">
              Chọn Mẫu (Template)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NOTE_TEMPLATES.map((tmpl) => {
                const isSelected = selectedTemplate.id === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tmpl)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#ded7c9] border-[#ad5a2d] shadow-2xs ring-1 ring-[#ad5a2d]/30'
                        : 'bg-[#f5f1e8] hover:bg-[#eae4d8] border-[#ded7ca]'
                    }`}
                  >
                    <span className="text-xl shrink-0 mt-0.5">{tmpl.icon}</span>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs text-[#1c1917] leading-tight">
                        {tmpl.name}
                      </h4>
                      <p className="text-[11px] text-[#78716c] mt-1 leading-snug">
                        {tmpl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note Title */}
          <div>
            <label className="block font-semibold text-[#1c1917] mb-1.5">
              Tiêu đề Ghi chú
            </label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tiêu đề note..."
              className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-[#1c1917] placeholder-[#a8a29e] transition-colors"
            />
          </div>

          {/* Folder Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-[#1c1917]">Lưu vào Thư mục</label>
              {onCreateFolder && (
                <button
                  type="button"
                  onClick={() => setIsCreatingNewFolder((prev) => !prev)}
                  className="text-[11px] text-[#ad5a2d] hover:underline cursor-pointer flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isCreatingNewFolder ? 'Chọn thư mục có sẵn' : 'Tạo thư mục mới'}</span>
                </button>
              )}
            </div>

            {isCreatingNewFolder ? (
              <input
                type="text"
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Nhập tên thư mục mới..."
                className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-[#1c1917]"
              />
            ) : (
              <div className="relative">
                <select
                  value={selectedFolderId || ''}
                  onChange={(e) => setSelectedFolderId(e.target.value || null)}
                  className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-[#2c2824] cursor-pointer appearance-none pr-8 transition-colors"
                >
                  <option value="">General Notes (Root - Không phân mục)</option>
                  {folders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {folder.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#8c827a] pointer-events-none" />
              </div>
            )}
          </div>

          {/* Tags Input */}
          <div>
            <label className="block font-semibold text-[#1c1917] mb-1.5">
              Tags (Tùy chọn, cách nhau bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="architecture, adr, backend..."
              className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-xl px-3.5 py-2.5 text-xs text-[#1c1917] placeholder-[#a8a29e] transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#ede7dc]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#57534e] hover:text-[#1c1917] bg-[#ede7dc] hover:bg-[#ded7ca] border border-[#ded7ca] rounded-xl transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-[#2c2824] hover:bg-[#44403c] active:bg-[#1c1917] text-[#faf8f5] rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 text-[#e5a982]" />
              <span>Tạo Ghi chú</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
