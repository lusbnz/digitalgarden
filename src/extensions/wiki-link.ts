import { Extension } from '@tiptap/react';
import Suggestion, { type SuggestionOptions } from '@tiptap/suggestion';
import { PluginKey } from '@tiptap/pm/state';
import { ReactRenderer } from '@tiptap/react';
import tippy, { type Instance as TippyInstance } from 'tippy.js';
import { v4 as uuidv4 } from 'uuid';
import { WikiLinkList, type WikiLinkListRef } from '../components/editor/WikiLinkList';
import { db } from '../db/database';
import type { NoteDocument } from '../db/schema';

export const WikiLinkPluginKey = new PluginKey('wikiLinkSuggestion');

export interface WikiLinkOptions {
  suggestion: Omit<SuggestionOptions<NoteDocument>, 'editor'>;
  onNavigateToNote?: (noteId: string) => void;
}

export const WikiLinkExtension = Extension.create<WikiLinkOptions>({
  name: 'wikiLink',

  addOptions() {
    return {
      suggestion: {
        char: '[[',
        pluginKey: WikiLinkPluginKey,
        items: async ({ query }: { query: string }) => {
          const normalized = query.toLowerCase().trim();
          const allNotes = await db.notes.toArray();
          if (!normalized) {
            return allNotes.slice(0, 8);
          }
          return allNotes
            .filter((n) => n.title.toLowerCase().includes(normalized))
            .slice(0, 8);
        },
        render: () => {
          let component: ReactRenderer<WikiLinkListRef> | null = null;
          let popup: TippyInstance[] | null = null;

          return {
            onStart: (props) => {
              component = new ReactRenderer(WikiLinkList, {
                props: {
                  ...props,
                  query: props.query,
                },
                editor: props.editor,
              });

              if (!props.clientRect) {
                return;
              }

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect as () => DOMRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
                theme: 'devwiki',
              });
            },

            onUpdate: (props) => {
              component?.updateProps({
                ...props,
                query: props.query,
              });

              if (!props.clientRect || !popup?.[0]) {
                return;
              }

              popup[0].setProps({
                getReferenceClientRect: props.clientRect as () => DOMRect,
              });
            },

            onKeyDown: (props) => {
              if (props.event.key === 'Escape') {
                popup?.[0]?.destroy();
                return true;
              }

              return component?.ref?.onKeyDown(props) ?? false;
            },

            onExit: () => {
              popup?.[0]?.destroy();
              component?.destroy();
            },
          };
        },
        command: async ({ editor, range, props }) => {
          let noteId = props.id;
          const noteTitle = props.label;

          // If creating a brand new note on the fly
          if (props.isCreateNew || !noteId) {
            noteId = uuidv4();
            const now = Date.now();
            await db.notes.add({
              id: noteId,
              title: noteTitle,
              content: JSON.stringify({
                type: 'doc',
                content: [{ type: 'paragraph', content: [] }],
              }),
              createdAt: now,
              updatedAt: now,
            });
          }

          // Insert the wiki link as a styled hyperlink
          editor
            .chain()
            .focus()
            .deleteRange(range)
            .insertContent([
              {
                type: 'text',
                text: noteTitle,
                marks: [
                  {
                    type: 'link',
                    attrs: {
                      href: `#note-${noteId}`,
                      class: 'wiki-link',
                      target: null,
                    },
                  },
                ],
              },
              {
                type: 'text',
                text: ' ',
              },
            ])
            .run();
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});
