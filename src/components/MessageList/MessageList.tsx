import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { MessageBubble } from '../MessageBubble';
import { TypingIndicator } from '../TypingIndicator/TypingIndicator';
import { AgentError } from '../AgentError/AgentError';
import { CaseHandoff } from '../CaseHandoff/CaseHandoff';
import { BillSummary } from '../BillSummary/BillSummary';
import { HandoverDivider } from '../HandoverDivider/HandoverDivider';
import { HANDOVER_COPY } from '../HandoverDivider/content';
import { ASSISTANTS } from '../assistant/assistants';
import { AssistantIcon } from '../assistant/AssistantIcon';
import { getAnnouncements, type ChatItem, type HandoverOffer } from './announcements';
import { AnnounceContext } from './announceContext';
import { useAssistant } from '../assistant/assistantContext';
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
  /** The customer accepted a handover offer. Without it, offers show no button. */
  onHandover?: (offer: HandoverOffer) => void;
  /** Called with each text sent to the live region (useful for tests and demos) */
  onAnnounce?: (text: string) => void;
  /** Gives the parent `announce(text)`, so it can use this list's live region too */
  ref?: Ref<MessageListHandle>;
};

export type MessageListHandle = { announce: (text: string) => void };

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function MessageList({
  items,
  label,
  contactHref = '/contact',
  onRetry,
  onStop,
  onTryAgain,
  onHandover,
  onAnnounce,
  ref,
}: MessageListProps) {
  const assistant = useAssistant();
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
    const texts = getAnnouncements(prevItems.current, items, assistant.name);
    prevItems.current = items;
    announce(...texts);
  }, [items, announce, assistant.name]);

  useImperativeHandle(ref, () => ({ announce: (text: string) => announce(text) }), [announce]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A handover offer's button only shows while the offer is the latest item.
  // Once the conversation moves on (e.g. the customer types "no"), it goes away.
  const lastId = items[items.length - 1]?.id;

  return (
    <AnnounceContext.Provider value={announce}>
    <div className="lumen-message-list-root">
      <ul className="lumen-message-list" aria-label={label ?? `Conversation with ${assistant.name}`}>
        {items.map((item) => {
          switch (item.type) {
            case 'typing':
              return <TypingIndicator key={item.id} />;
            case 'agent-error':
              return <AgentError key={item.id} contactHref={contactHref} onTryAgain={() => onTryAgain?.(item.id)} />;
            case 'case-handoff':
              return <CaseHandoff key={item.id} caseNumber={item.caseNumber} email={item.email} timestamp={item.timestamp} />;
            case 'handover':
              return <HandoverDivider key={item.id} to={item.to} />;
            case 'bill-summary':
              return (
                <BillSummary
                  key={item.id}
                  amount={item.amount}
                  period={item.period}
                  dueDate={item.dueDate}
                  payHref={item.payHref}
                  timestamp={item.timestamp}
                />
              );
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
                  links={item.links}
                  action={
                    item.handover && onHandover && item.id === lastId
                      ? {
                          label: HANDOVER_COPY.open(ASSISTANTS[item.handover.to].name),
                          icon: <AssistantIcon id={item.handover.to} />,
                          onClick: () => onHandover(item.handover!),
                        }
                      : undefined
                  }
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
