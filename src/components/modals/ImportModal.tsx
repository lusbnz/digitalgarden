import React, { useState, useRef, useEffect } from 'react';
import { importMarkdownFiles } from '../../lib/importUtils';
import { Upload, X, CheckCircle2 } from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const count = await importMarkdownFiles(Array.from(files));
      setImportedCount(count);
      onImportComplete();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Không thể import file. Vui lòng kiểm tra lại định dạng .md.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/35 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#faf8f5] border border-[#dcd4c6] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              <Upload className="w-3.5 h-3.5 text-[#e5a982]" />
            </div>
            <h3 className="font-semibold text-sm text-[#1c1917]">Import Markdown Notes</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".md,.markdown,.txt"
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[#c26d41] bg-[#f5f1e8]'
                : 'border-[#ded7ca] hover:border-[#ad5a2d] bg-[#fdfcf9]'
            }`}
          >
            <Upload className="w-10 h-10 mx-auto mb-3 text-[#ad5a2d]" />
            <p className="text-sm font-medium text-[#1c1917] mb-1">
              {isProcessing ? 'Processing files...' : 'Drag and drop Markdown files (.md) here'}
            </p>
            <p className="text-xs text-[#8c827a]">
              {isProcessing ? 'Importing into IndexedDB...' : 'or click to select from your computer'}
            </p>
          </div>

          {errorMessage && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-xs text-red-800">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-red-500 hover:text-red-700 font-bold p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {importedCount !== null && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Successfully imported {importedCount} notes into your garden!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
