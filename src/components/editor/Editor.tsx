import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Typography from '@tiptap/extension-typography';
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
import xml from 'highlight.js/lib/languages/xml'; // html/xml
import css from 'highlight.js/lib/languages/css';
import markdown from 'highlight.js/lib/languages/markdown';

import type { NoteDocument } from '../../db/schema';
import { WikiLinkExtension } from '../../extensions/wiki-link';
import { MenuBar } from './MenuBar';
import { EditorHeader } from './EditorHeader';
import { EditorBubbleMenu } from './EditorBubbleMenu';
import { EditorFooter } from './EditorFooter';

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

interface EditorProps {
  note: NoteDocument;
  onSaveContent: (id: string, contentJson: string) => Promise<void>;
  onUpdateTitle: (id: string, title: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onSelectNote: (id: string) => void;
}

export const Editor: React.FC<EditorProps> = ({
  note,
  onSaveContent,
  onUpdateTitle,
  onDeleteNote,
  onSelectNote,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        codeBlock: false, // Disallow default to use CodeBlockLowlight
        heading: {
          levels: [1, 2, 3],
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: 'typescript',
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Typography,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'editor-link text-[#ad5a2d] hover:text-[#8c421e] underline cursor-pointer',
        },
      }),
      Placeholder.configure({
        placeholder: 'Write notes, code snippets, or type [[ to link another note...',
      }),
      WikiLinkExtension,
    ],
    content: getInitialContent(note.content),
    editorProps: {
      attributes: {
        class:
          'focus:outline-none min-h-[500px] px-8 py-6 max-w-4xl mx-auto font-sans text-base text-[#2c2824]',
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

  // Keep editor content in sync when switching notes
  useEffect(() => {
    if (editor && note) {
      const currentDoc = JSON.stringify(editor.getJSON());
      if (currentDoc !== note.content) {
        editor.commands.setContent(getInitialContent(note.content), {
          emitUpdate: false,
        });
      }
    }
  }, [note.id]);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#faf8f5]">
      <EditorHeader
        note={note}
        onTitleChange={(newTitle) => onUpdateTitle(note.id, newTitle)}
        onDeleteNote={onDeleteNote}
        isSaving={isSaving}
      />
      <MenuBar editor={editor} />
      <EditorBubbleMenu editor={editor} />
      <div className="flex-1 w-full max-w-4xl mx-auto">
        <EditorContent editor={editor} />
      </div>
      <EditorFooter note={note} />
    </div>
  );
};
