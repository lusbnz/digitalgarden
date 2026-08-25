import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import type { Editor } from '@tiptap/react';
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  SquareCode,
  Quote,
  Minus,
  Sparkles,
  Info,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

export interface SlashCommandItem {
  title: string;
  desc: string;
  icon: React.ElementType;
  command: (editor: Editor) => void;
}

export interface SlashCommandListProps {
  items: SlashCommandItem[];
  command: (item: SlashCommandItem) => void;
  editor: Editor;
}

export interface SlashCommandListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

export const SlashCommandList = forwardRef<SlashCommandListRef, SlashCommandListProps>(
  (props, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
      setSelectedIndex(0);
    }, [props.items]);

    const selectItem = (index: number) => {
      const item = props.items[index];
      if (item) {
        props.command(item);
      }
    };

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (props.items.length === 0) return false;

        if (event.key === 'ArrowUp') {
          setSelectedIndex((prev) =>
            prev <= 0 ? props.items.length - 1 : prev - 1
          );
          return true;
        }

        if (event.key === 'ArrowDown') {
          setSelectedIndex((prev) =>
            prev >= props.items.length - 1 ? 0 : prev + 1
          );
          return true;
        }

        if (event.key === 'Enter') {
          selectItem(selectedIndex);
          return true;
        }

        return false;
      },
    }));

    return (
      <div className="w-72 max-h-80 overflow-y-auto bg-[#faf8f5] border border-[#dcd4c6] rounded-xl shadow-2xl p-1 text-xs text-[#2c2824] backdrop-blur-md">
        <div className="px-2.5 py-1.5 text-[10px] font-semibold text-[#8c827a] uppercase tracking-wider border-b border-[#eee8dc] mb-1">
          Insert Block (Slash Command)
        </div>

        {props.items.length > 0 ? (
          props.items.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                type="button"
                onClick={() => selectItem(index)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                  index === selectedIndex
                    ? 'bg-[#ded7c9] text-[#1c1917] font-medium'
                    : 'text-[#44403c] hover:bg-[#ede6da]'
                }`}
              >
                <div className="w-6 h-6 rounded-md bg-[#ede7dc] border border-[#dfd7c8] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-[#ad5a2d]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#1c1917] leading-none">{item.title}</p>
                  <p className="text-[10px] text-[#8c827a] leading-none mt-1">{item.desc}</p>
                </div>
              </button>
            );
          })
        ) : (
          <div className="p-3 text-center text-[#8c827a] text-xs">
            <p>No matching commands</p>
          </div>
        )}
      </div>
    );
  }
);

SlashCommandList.displayName = 'SlashCommandList';

export const defaultSlashCommands: SlashCommandItem[] = [
  {
    title: 'Heading 1',
    desc: 'Large section heading',
    icon: Heading1,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    title: 'Heading 2',
    desc: 'Medium section heading',
    icon: Heading2,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    title: 'Heading 3',
    desc: 'Small section heading',
    icon: Heading3,
    command: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    title: 'Bullet List',
    desc: 'Simple bulleted list',
    icon: List,
    command: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    title: 'Numbered List',
    desc: 'List with ordered numbers',
    icon: ListOrdered,
    command: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    title: 'Task List',
    desc: 'Checklist with to-do checkboxes',
    icon: CheckSquare,
    command: (editor) => editor.chain().focus().toggleTaskList().run(),
  },
  {
    title: 'Code Block',
    desc: 'Code snippet with syntax highlighting',
    icon: SquareCode,
    command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
  },
  {
    title: 'Mermaid Diagram',
    desc: 'Interactive architecture & flow chart',
    icon: Sparkles,
    command: (editor) =>
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'codeBlock',
          attrs: { language: 'mermaid' },
          content: [{ type: 'text', text: 'graph TD;\n    A[Start] --> B(Process);\n    B --> C{Decision};\n    C -->|Yes| D[Done];\n    C -->|No| B;' }],
        })
        .run(),
  },
  {
    title: 'Callout Note',
    desc: 'Informational note box',
    icon: Info,
    command: (editor) =>
      editor
        .chain()
        .focus()
        .insertContent(
          '<div class="callout callout-note"><div class="callout-title">ℹ️ Note</div><p>Add your note here...</p></div>'
        )
        .run(),
  },
  {
    title: 'Callout Tip',
    desc: 'Best practice or tip box',
    icon: Lightbulb,
    command: (editor) =>
      editor
        .chain()
        .focus()
        .insertContent(
          '<div class="callout callout-tip"><div class="callout-title">💡 Tip</div><p>Add your helpful tip here...</p></div>'
        )
        .run(),
  },
  {
    title: 'Callout Warning',
    desc: 'Warning or caution box',
    icon: AlertTriangle,
    command: (editor) =>
      editor
        .chain()
        .focus()
        .insertContent(
          '<div class="callout callout-warning"><div class="callout-title">⚠️ Warning</div><p>Add your warning here...</p></div>'
        )
        .run(),
  },
  {
    title: 'Quote',
    desc: 'Blockquote callout',
    icon: Quote,
    command: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    title: 'Divider',
    desc: 'Horizontal separation line',
    icon: Minus,
    command: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
];
