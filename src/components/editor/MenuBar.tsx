import React from 'react';
import type { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  SquareCode,
  Minus,
  Undo,
  Redo,
} from 'lucide-react';

interface MenuBarProps {
  editor: Editor | null;
}

export const MenuBar: React.FC<MenuBarProps> = ({ editor }) => {
  if (!editor) {
    return null;
  }

  const items = [
    {
      icon: Bold,
      title: 'Bold (Ctrl+B)',
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: () => editor.isActive('bold'),
    },
    {
      icon: Italic,
      title: 'Italic (Ctrl+I)',
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: () => editor.isActive('italic'),
    },
    {
      icon: Strikethrough,
      title: 'Strikethrough (Ctrl+Shift+X)',
      action: () => editor.chain().focus().toggleStrike().run(),
      isActive: () => editor.isActive('strike'),
    },
    {
      icon: Code,
      title: 'Inline Code (Ctrl+E)',
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: () => editor.isActive('code'),
    },
    { type: 'divider' },
    {
      icon: Heading1,
      title: 'Heading 1 (#)',
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: () => editor.isActive('heading', { level: 1 }),
    },
    {
      icon: Heading2,
      title: 'Heading 2 (##)',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: () => editor.isActive('heading', { level: 2 }),
    },
    {
      icon: Heading3,
      title: 'Heading 3 (###)',
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: () => editor.isActive('heading', { level: 3 }),
    },
    { type: 'divider' },
    {
      icon: List,
      title: 'Bullet List (- or *)',
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: () => editor.isActive('bulletList'),
    },
    {
      icon: ListOrdered,
      title: 'Numbered List (1.)',
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: () => editor.isActive('orderedList'),
    },
    {
      icon: CheckSquare,
      title: 'Task List ([ ])',
      action: () => editor.chain().focus().toggleTaskList().run(),
      isActive: () => editor.isActive('taskList'),
    },
    {
      icon: SquareCode,
      title: 'Code Block (```)',
      action: () => editor.chain().focus().toggleCodeBlock().run(),
      isActive: () => editor.isActive('codeBlock'),
    },
    {
      icon: Quote,
      title: 'Blockquote (>)',
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: () => editor.isActive('blockquote'),
    },
    {
      icon: Minus,
      title: 'Horizontal Rule (---)',
      action: () => editor.chain().focus().setHorizontalRule().run(),
      isActive: () => false,
    },
    { type: 'divider' },
    {
      icon: Undo,
      title: 'Undo (Ctrl+Z)',
      action: () => editor.chain().focus().undo().run(),
      isActive: () => false,
      disabled: !editor.can().undo(),
    },
    {
      icon: Redo,
      title: 'Redo (Ctrl+Y)',
      action: () => editor.chain().focus().redo().run(),
      isActive: () => false,
      disabled: !editor.can().redo(),
    },
  ];

  return (
    <div className="flex items-center gap-0.5 px-3 sm:px-6 py-1.5 bg-[#faf8f5] border-b border-[#e7e1d5] text-[#78716c] sticky top-0 z-10 backdrop-blur-md bg-opacity-95 overflow-x-auto no-scrollbar whitespace-nowrap shrink-0">
      {items.map((item, index) => {
        if (item.type === 'divider') {
          return <div key={index} className="w-[1px] h-4 bg-[#ded7ca] mx-1 shrink-0 self-center" />;
        }

        const Icon = item.icon!;
        const active = item.isActive ? item.isActive() : false;

        return (
          <button
            key={index}
            type="button"
            title={item.title}
            disabled={item.disabled}
            onClick={item.action}
            className={`p-1.5 rounded text-xs transition-colors flex items-center justify-center shrink-0 cursor-pointer ${
              item.disabled
                ? 'opacity-30 cursor-not-allowed'
                : active
                ? 'bg-[#ded7c9] text-[#1c1917] font-semibold border border-[#cfc6b5]'
                : 'hover:bg-[#eae4d8] hover:text-[#1c1917]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}

      <div className="ml-auto flex items-center gap-2 text-xs text-[#8c827a] shrink-0">
        <button
          type="button"
          onClick={() => editor.chain().focus().insertContent('[[').run()}
          className="hidden sm:inline-flex items-center gap-1 bg-[#eae4d8] hover:bg-[#ded7c9] px-2 py-0.5 rounded text-[11px] font-mono border border-[#ded7ca] text-[#78716c] transition-colors cursor-pointer"
          title="Insert Wiki Link"
        >
          <span className="text-[#ad5a2d] font-bold">[[</span> link notes
        </button>
      </div>
    </div>
  );
};
