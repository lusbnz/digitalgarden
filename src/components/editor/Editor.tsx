import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Typography from '@tiptap/extension-typography';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { createLowlight } from 'lowlight';

// Highlight.js language definitions
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import go from 'highlight.js/lib/languages/go';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import json from 'highlight.js/lib/languages/json';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import markdown from 'highlight.js/lib/languages/markdown';
import yaml from 'highlight.js/lib/languages/yaml';
import diff from 'highlight.js/lib/languages/diff';
import cpp from 'highlight.js/lib/languages/cpp';
import java from 'highlight.js/lib/languages/java';

import type { NoteDocument } from '../../db/schema';
import { WikiLinkExtension } from '../../extensions/wiki-link';
import { SlashCommandExtension } from '../../extensions/slash-command';
import { PasteMarkdownExtension } from '../../extensions/paste-markdown';
import { MenuBar } from './MenuBar';
import { EditorHeader, type EditorWidth } from './EditorHeader';
import { EditorBubbleMenu } from './EditorBubbleMenu';
import { EditorFooter } from './EditorFooter';
import { BacklinksPanel } from './BacklinksPanel';
import { MermaidBlock } from './MermaidBlock';
import { TableOfContents } from './TableOfContents';

// Initialize lowlight and register languages
const lowlight = createLowlight();
lowlight.register('javascript', javascript);
lowlight.register('js', javascript);
lowlight.register('typescript', typescript);
lowlight.register('ts', typescript);
lowlight.register('python', python);
lowlight.register('py', python);
lowlight.register('rust', rust);
lowlight.register('rs', rust);
lowlight.register('go', go);
lowlight.register('bash', bash);
lowlight.register('sh', bash);
lowlight.register('sql', sql);
lowlight.register('json', json);
lowlight.register('html', xml);
lowlight.register('xml', xml);
lowlight.register('css', css);
lowlight.register('markdown', markdown);
lowlight.register('md', markdown);
lowlight.register('yaml', yaml);
lowlight.register('yml', yaml);
lowlight.register('diff', diff);
lowlight.register('cpp', cpp);
lowlight.register('java', java);

import { LockedNoteView } from './LockedNoteView';

interface EditorProps {
  note: NoteDocument;
  isUnlocked: boolean;
  onUnlockNote: (id: string, decryptedContent?: string) => void;
  onSaveContent: (id: string, contentJson: string) => Promise<void>;
  onUpdateTitle: (id: string, title: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onSelectNote: (id: string) => void;
  onOpenHistory: () => void;
  onOpenSetLock: () => void;
  onToggleSidebar?: () => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  isSplitActive?: boolean;
  panePosition?: 'left' | 'right';
  isActivePane?: boolean;
  onFocusPane?: () => void;
  onToggleSplit?: () => void;
  onCloseSplit?: () => void;
}

export const Editor: React.FC<EditorProps> = ({
  note,
  isUnlocked,
  onUnlockNote,
  onSaveContent,
  onUpdateTitle,
  onDeleteNote,
  onSelectNote,
  onOpenHistory,
  onOpenSetLock,
  onToggleSidebar,
  isFocusMode = false,
  onToggleFocusMode,
  isSplitActive = false,
  panePosition,
  isActivePane = false,
  onFocusPane,
  onToggleSplit,
  onCloseSplit,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [contentWidth, setContentWidth] = useState<EditorWidth>(() => {
    if (isSplitActive) return 'full';
    return (localStorage.getItem('digitalgarden:contentWidth') as EditorWidth) || 'wide';
  });
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChangeContentWidth = (newWidth: EditorWidth) => {
    setContentWidth(newWidth);
    localStorage.setItem('digitalgarden:contentWidth', newWidth);
  };

  // Helper to parse content JSON safely
  const getInitialContent = (rawContent: string) => {
    try {
      return JSON.parse(rawContent);
    } catch {
      return rawContent || '<p></p>';
    }
  };

  const handleContentUpdate = useCallback(
    (jsonContent: string) => {
      setIsSaving(true);
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(async () => {
        await onSaveContent(note.id, jsonContent);
        setIsSaving(false);
      }, 400);
    },
    [note.id, onSaveContent]
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: false,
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
      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: 'rounded-xl max-w-full my-4 border border-[#ded7ca] shadow-md',
        },
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Typography,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'editor-link text-[#ad5a2d] hover:text-[#8c421e] underline cursor-pointer',
        },
      }),
      Placeholder.configure({
        placeholder: "Write thoughts, code, or type '/' for commands, '[[' to link...",
      }),
      WikiLinkExtension,
      SlashCommandExtension,
      PasteMarkdownExtension,
    ],
    content: getInitialContent(note.content),
    editorProps: {
      attributes: {
        class:
          'focus:outline-none min-h-[500px] py-6 font-sans text-base text-[#2c2824]',
      },
      handlePaste: (view, event) => {
        const items = Array.from(event.clipboardData?.items || []);
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              const reader = new FileReader();
              reader.onload = (e) => {
                const src = e.target?.result as string;
                if (src) {
                  view.dispatch(
                    view.state.tr.replaceSelectionWith(
                      view.state.schema.nodes.image.create({ src })
                    )
                  );
                }
              };
              reader.readAsDataURL(file);
              return true;
            }
          }
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files || []);
        for (const file of files) {
          if (file.type.startsWith('image/')) {
            event.preventDefault();
            const reader = new FileReader();
            reader.onload = (e) => {
              const src = e.target?.result as string;
              if (src) {
                view.dispatch(
                  view.state.tr.replaceSelectionWith(
                    view.state.schema.nodes.image.create({ src })
                  )
                );
              }
            };
            reader.readAsDataURL(file);
            return true;
          }
        }
        return false;
      },
      handleClick: (_view, _pos, event) => {
        const target = event.target as HTMLElement;
        const link = target.closest('a');
        if (link) {
          const href = link.getAttribute('href');
          if (href && href.startsWith('#note-')) {
            event.preventDefault();
            const targetNoteId = href.replace('#note-', '');
            onSelectNote(targetNoteId);
            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const json = JSON.stringify(ed.getJSON());
      handleContentUpdate(json);
    },
  });

  // Keep editor content in sync when switching notes or when note is unlocked with decrypted content
  useEffect(() => {
    if (editor && note && isUnlocked) {
      const currentDoc = JSON.stringify(editor.getJSON());
      if (currentDoc !== note.content) {
        editor.commands.setContent(getInitialContent(note.content), {
          emitUpdate: false,
        });
      }
    }
  }, [note.id, note.content, isUnlocked]);

  // Width wrapper class
  const [isTOCOpen, setIsTOCOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFocusMode && onToggleFocusMode) {
        onToggleFocusMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode, onToggleFocusMode]);

  const widthContainerClass =
    contentWidth === 'full'
      ? 'w-full px-4 sm:px-12'
      : contentWidth === 'wide'
      ? 'w-full max-w-5xl mx-auto px-4 sm:px-8'
      : 'w-full max-w-3xl mx-auto px-4 sm:px-8';

  if (note.isLocked && !isUnlocked) {
    return <LockedNoteView note={note} onUnlock={onUnlockNote} />;
  }

  return (
    <div
      onClick={onFocusPane}
      className={`flex-1 flex flex-col h-full overflow-hidden bg-[#faf8f5] relative transition-all duration-150 ${
        isFocusMode ? 'z-50' : ''
      } ${
        isSplitActive && isActivePane ? 'ring-2 ring-[#ad5a2d]/30 ring-inset' : ''
      }`}
    >
      {/* Floating Exit Button in Focus Mode */}
      {isFocusMode && (
        <div className="absolute top-4 right-4 z-50 animate-in fade-in duration-200">
          <button
            type="button"
            onClick={onToggleFocusMode}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2c2824]/90 hover:bg-[#1c1917] text-[#faf8f5] text-xs font-semibold rounded-full shadow-lg backdrop-blur-xs transition-all cursor-pointer"
          >
            <span>Thoát Focus Mode</span>
            <kbd className="text-[10px] text-[#a8a29e] bg-[#3f3a34] px-1 rounded font-mono">Esc</kbd>
          </button>
        </div>
      )}

      {!isFocusMode && (
        <>
          <EditorHeader
            note={note}
            onTitleChange={(newTitle) => onUpdateTitle(note.id, newTitle)}
            onDeleteNote={onDeleteNote}
            isSaving={isSaving}
            contentWidth={contentWidth}
            onChangeContentWidth={handleChangeContentWidth}
            onOpenHistory={onOpenHistory}
            onOpenSetLock={onOpenSetLock}
            onToggleSidebar={onToggleSidebar}
            isTOCOpen={isTOCOpen}
            onToggleTOC={() => setIsTOCOpen((prev) => !prev)}
            isFocusMode={isFocusMode}
            onToggleFocusMode={onToggleFocusMode || (() => {})}
            isSplitActive={isSplitActive}
            panePosition={panePosition}
            isActivePane={isActivePane}
            onToggleSplit={onToggleSplit}
            onCloseSplit={onCloseSplit}
          />
          <MenuBar editor={editor} />
        </>
      )}

      {/* Editor Body + Table of Contents side panel */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        <div className="flex-1 overflow-y-auto flex flex-col scroll-smooth">
          {isFocusMode && (
            <div className={`pt-12 pb-4 ${widthContainerClass}`}>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1c1917] tracking-tight leading-tight">
                {note.title || 'Untitled Note'}
              </h1>
            </div>
          )}

          <EditorBubbleMenu editor={editor} />
          <div className={`flex-1 transition-all duration-150 py-4 ${widthContainerClass}`}>
            <EditorContent editor={editor} />
            {!isFocusMode && <BacklinksPanel note={note} onSelectNote={onSelectNote} />}
          </div>
          {!isFocusMode && <EditorFooter note={note} contentWidth={contentWidth} />}
        </div>

        {/* Table of Contents panel */}
        {!isFocusMode && (
          <TableOfContents
            editor={editor}
            isOpen={isTOCOpen}
            onClose={() => setIsTOCOpen(false)}
          />
        )}
      </div>
    </div>
  );
};
