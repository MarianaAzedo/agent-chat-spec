import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageBubble } from '../MessageBubble';
import { TypingIndicator } from '../TypingIndicator/TypingIndicator';
import { AgentError } from '../AgentError/AgentError';
import { CaseHandoff } from '../CaseHandoff/CaseHandoff';
import { getAnnouncements, type ChatItem } from './announcements';
import { AnnounceContext } from './announceContext';
import '../shared/shared.css';
import './MessageList.css';

export type MessageListProps = {
  items: ChatItem[];
  /** Accessible name for the list */
  label?: string;
  /** Where "Contact us" in the error state goes */
  contactHref?: string;
  onRetry?: (id: string) => void;
  onStop?: (id: string) => void;
  onTryAgain?: (id: string) => void;
  /** Called with each text sent to the live region (useful for tests and demos) */
  onAnnounce?: (text: string) => void;
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function MessageList({
  items,
  label = 'Conversation with Lumen assistant',
  contactHref = '/contact',
  onRetry,
  onStop,
  onTryAgain,
  onAnnounce,
}: MessageListProps) {
  const [announcement, setAnnouncement] = useState('');
  const prevItems = useRef(items); // starting history is not announced
  const queue = useRef<string[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const onAnnounceRef = useRef(onAnnounce);
  onAnnounceRef.current = onAnnounce;

  /**
   * Send text to the live region. Announcements that happen close together are
   * batched, and the region is cleared first so the same sentence twice in a
   * row is still read out.
   */
  const announce = useCallback((...texts: string[]) => {
    if (!texts.length) return;
    queue.current.push(...texts);
    if (timer.current !== undefined) return;
    setAnnouncement('');
    timer.current = window.setTimeout(() => {
      const text = queue.current.join(' ');
      queue.current = [];
      timer.current = undefined;
      setAnnouncement(text);
      onAnnounceRef.current?.(text);
    }, 150);
  }, []);

  useEffect(() => {
    const texts = getAnnouncements(prevItems.current, items);
    prevItems.current = items;
    announce(...texts);
  }, [items, announce]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <AnnounceContext.Provider value={announce}>
    <div className="lumen-message-list-root">
      <ul className="lumen-message-list" aria-label={label}>
        {items.map((item) => {
          switch (item.type) {
            case 'typing':
              return <TypingIndicator key={item.id} />;
            case 'agent-error':
              return <AgentError key={item.id} contactHref={contactHref} onTryAgain={() => onTryAgain?.(item.id)} />;
            case 'case-handoff':
              return <CaseHandoff key={item.id} caseNumber={item.caseNumber} email={item.email} timestamp={item.timestamp} />;
            case 'message':
              return item.author === 'customer' ? (
                <MessageBubble key={item.id} author="customer" timestamp={item.timestamp} status={item.status} onRetry={() => onRetry?.(item.id)}>
                  {item.text}
                </MessageBubble>
              ) : (
                <MessageBubble
                  key={item.id}
                  author="agent"
                  timestamp={item.timestamp}
                  streaming={item.streaming}
                  stopped={item.stopped}
                  onStop={() => onStop?.(item.id)}
                >
                  {item.text}
                </MessageBubble>
              );
          }
        })}
      </ul>

      {/* The one live region. Polite = waits until the screen reader is idle. */}
      <div className="lumen-visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
    </AnnounceContext.Provider>
  );
}
