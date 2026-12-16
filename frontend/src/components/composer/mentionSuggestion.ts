import { ReactRenderer } from '@tiptap/react';
import type { SuggestionOptions } from '@tiptap/suggestion';
import tippy, { type Instance } from 'tippy.js';

import MentionsList, { type Mentionable } from './MentionsList';

/** Suggestions of the Mention extension, among the given actors */
const mentionSuggestion = (getMentionables: () => Mentionable[]): Partial<SuggestionOptions<Mentionable>> => ({
  items: ({ query }) =>
    getMentionables()
      .filter(({ label }) => label.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 5),

  render: () => {
    let component: ReactRenderer<any, any>;
    let popup: Instance[] | undefined;

    return {
      onStart: props => {
        component = new ReactRenderer(MentionsList, { props, editor: props.editor });
        if (!props.clientRect) return;
        popup = tippy('body', {
          getReferenceClientRect: props.clientRect as () => DOMRect,
          appendTo: () => document.body,
          content: component.element,
          showOnCreate: true,
          interactive: true,
          trigger: 'manual',
          placement: 'bottom-start'
        });
      },
      onUpdate: props => {
        component.updateProps(props);
        if (props.clientRect) popup?.[0].setProps({ getReferenceClientRect: props.clientRect as () => DOMRect });
      },
      onKeyDown: props => {
        if (props.event.key === 'Escape') {
          popup?.[0].hide();
          return true;
        }
        return component.ref?.onKeyDown(props) ?? false;
      },
      onExit: () => {
        popup?.[0].destroy();
        component.destroy();
      }
    };
  }
});

export default mentionSuggestion;
