import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import type { NoteDocument } from '../../db/schema';
import { FileText, Plus } from 'lucide-react';

export interface WikiLinkListProps {
  items: NoteDocument[];
  command: (item: { id?: string; label: string; isCreateNew?: boolean }) => void;
  query: string;
}

export interface WikiLinkListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

export const WikiLinkList = forwardRef<WikiLinkListRef, WikiLinkListProps>(
  (props, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const hasExactMatch = props.items.some(
      (item) => item.title.toLowerCase() === props.query.toLowerCase().trim()
    );
    const showCreateOption = props.query.trim().length > 0 && !hasExactMatch;

    const totalOptionsCount = props.items.length + (showCreateOption ? 1 : 0);

    // Reset selection when query/items change
    useEffect(() => {
      setSelectedIndex(0);
    }, [props.items, props.query]);

    const selectItem = (index: number) => {
      if (index < props.items.length) {
        const item = props.items[index];
        if (item) {
          props.command({ id: item.id, label: item.title });
        }
      } else if (showCreateOption) {
        props.command({
          label: props.query.trim(),
          isCreateNew: true,
        });
      }
    };

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (totalOptionsCount === 0) return false;

        if (event.key === 'ArrowUp') {
          setSelectedIndex((prev) =>
            prev <= 0 ? totalOptionsCount - 1 : prev - 1
          );
          return true;
        }

        if (event.key === 'ArrowDown') {
          setSelectedIndex((prev) =>
            prev >= totalOptionsCount - 1 ? 0 : prev + 1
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
      <div className="w-80 max-h-72 overflow-y-auto bg-[#faf8f5] border border-[#dcd4c6] rounded-xl shadow-2xl p-1.5 text-sm text-[#2c2824] backdrop-blur-md">
        <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#8c827a] uppercase tracking-wider border-b border-[#eee8dc] mb-1 flex items-center justify-between">
          <span>Link to Note</span>
          <span className="text-[10px] text-[#a8a29e] font-mono">[[wikilink]]</span>
        </div>

        {props.items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectItem(index)}
            onMouseEnter={() => setSelectedIndex(index)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
              index === selectedIndex
                ? 'bg-[#ded7c9] text-[#1c1917] font-medium'
                : 'text-[#44403c] hover:bg-[#ede6da]'
            }`}
          >
            <FileText
              className={`w-4 h-4 shrink-0 ${
                index === selectedIndex ? 'text-[#ad5a2d]' : 'text-[#a8a29e]'
              }`}
            />
            <span className="truncate flex-1 text-xs sm:text-sm">{item.title}</span>
          </button>
        ))}

        {showCreateOption && (
          <button
            type="button"
            onClick={() => selectItem(props.items.length)}
            onMouseEnter={() => setSelectedIndex(props.items.length)}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer border-t border-[#eee8dc] mt-1 ${
              selectedIndex === props.items.length
                ? 'bg-[#ded7c9] text-[#1c1917] font-medium'
                : 'text-[#8c421e] hover:bg-[#ede6da]'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0 text-[#ad5a2d]" />
            <span className="truncate flex-1 text-xs">
              Create new note <span className="font-semibold italic">"{props.query}"</span>
            </span>
          </button>
        )}

        {props.items.length === 0 && !showCreateOption && (
          <div className="p-3 text-center text-[#8c827a] text-xs">
            <p>Type to search or create a note...</p>
          </div>
        )}
      </div>
    );
  }
);

WikiLinkList.displayName = 'WikiLinkList';
