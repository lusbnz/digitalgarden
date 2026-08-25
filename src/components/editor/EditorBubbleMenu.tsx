import React from 'react';
import { BubbleMenu } from '@tiptap/react/menus';
import type { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Quote,
  Link as LinkIcon,
} from 'lucide-react';

interface EditorBubbleMenuProps {
  editor: Editor | null;
}

export const EditorBubbleMenu: React.FC<EditorBubbleMenuProps> = ({ editor }) => {
  if (!editor) return null;

  const toggleLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Enter URL:', previousUrl);

    // cancelled
    if (url === null) return;

    // empty
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    // update link
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const items = [
    {
      icon: Bold,
      title: 'Bold',
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: () => editor.isActive('bold'),
    },
    {
      icon: Italic,
      title: 'Italic',
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: () => editor.isActive('italic'),
    },
    {
      icon: Strikethrough,
      title: 'Strike',
      action: () => editor.chain().focus().toggleStrike().run(),
      isActive: () => editor.isActive('strike'),
    },
    {
      icon: Code,
      title: 'Inline Code',
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: () => editor.isActive('code'),
    },
    {
      icon: LinkIcon,
      title: 'Hyperlink',
      action: toggleLink,
      isActive: () => editor.isActive('link'),
    },
    { type: 'divider' },
    {
      icon: Heading1,
      title: 'H1',
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: () => editor.isActive('heading', { level: 1 }),
    },
    {
      icon: Heading2,
      title: 'H2',
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: () => editor.isActive('heading', { level: 2 }),
    },
    {
      icon: Quote,
      title: 'Quote',
      action: () => editor.chain().focus().toggleBlockquote().run(),
      isActive: () => editor.isActive('blockquote'),
    },
  ];

  return (
    <BubbleMenu
      editor={editor}
      className="flex items-center gap-0.5 bg-[#2c2824] text-[#faf8f5] px-1.5 py-1 rounded-lg shadow-xl border border-[#44403c] backdrop-blur-md"
    >
      {items.map((item, index) => {
        if (item.type === 'divider') {
          return <div key={index} className="w-[1px] h-3.5 bg-[#57534e] mx-1 self-center" />;
        }

        const Icon = item.icon!;
        const active = item.isActive ? item.isActive() : false;

        return (
          <button
            key={index}
            type="button"
            title={item.title}
            onClick={item.action}
            className={`p-1.5 rounded text-xs transition-colors flex items-center justify-center cursor-pointer ${
              active
                ? 'bg-[#c26d41] text-white font-medium'
                : 'text-[#d6d3d1] hover:bg-[#44403c] hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}
    </BubbleMenu>
  );
};
