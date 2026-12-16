import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { useTranslate } from '@refinedev/core';

export type Mentionable = { id: string; label: string };

type Props = { items: Mentionable[]; command: (item: Mentionable) => void };

const MentionsList = forwardRef<{ onKeyDown: (props: { event: KeyboardEvent }) => boolean }, Props>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const translate = useTranslate();

    useEffect(() => setSelectedIndex(0), [items]);

    const select = (index: number) => items[index] && command(items[index]);

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (items.length === 0) return false;
        if (event.key === 'ArrowUp') {
          setSelectedIndex((selectedIndex + items.length - 1) % items.length);
          return true;
        }
        if (event.key === 'ArrowDown') {
          setSelectedIndex((selectedIndex + 1) % items.length);
          return true;
        }
        if (event.key === 'Enter') {
          select(selectedIndex);
          return true;
        }
        return false;
      }
    }));

    return (
      <div className="app-mentions">
        {items.length ? (
          items.map((item, index) => (
            <button
              key={item.id}
              className={index === selectedIndex ? 'selected' : undefined}
              onClick={() => select(index)}
            >
              {item.label}
            </button>
          ))
        ) : (
          <div>{translate('app.message.no_result')}</div>
        )}
      </div>
    );
  }
);

export default MentionsList;
