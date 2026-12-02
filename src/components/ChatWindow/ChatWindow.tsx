import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';
import { AssistantContext } from '../assistant/assistantContext';
import { AssistantIcon } from '../assistant/AssistantIcon';
import { CloseIcon } from '../icons/icons';
import { MessageList, type MessageListHandle } from '../MessageList/MessageList';
import type { ChatItem, HandoverOffer } from '../MessageList/announcements';
import { MessageInput } from '../MessageInput/MessageInput';
import { useDialog } from '../shared/useDialog';
import { MOBILE_QUERY, useMediaQuery } from '../shared/useMediaQuery';
import '../shared/shared.css';
import './ChatWindow.css';

export type ChatWindowProps = {
  /** Which assistant: decides the name, colour and icon */
  assistant: ChoosableAssistantId;
  items: ChatItem[];
  onSend: (text: string) => void;
  onClose: () => void;
  onStop?: (id: string) => void;
  onRetry?: (id: string) => void;
  onTryAgain?: (id: string) => void;
  /** The customer accepted an offer to continue with the other assistant */
  onHandover?: (offer: HandoverOffer) => void;
  contactHref?: string;
};

/** True while the assistant is thinking or a reply is still streaming */
const isBusy = (items: ChatItem[]) =>
  items.some((i) => i.type === 'typing' || (i.type === 'message' && i.author === 'agent' && i.streaming));

/**
 * Header + MessageList + MessageInput.
 * Desktop: a floating panel (non-modal; the page stays usable).
 * Mobile: full screen and modal (the page behind is blocked).
 * Opening focuses the text field. The parent returns focus to the launcher on close.
 */
export function ChatWindow({
  assistant: assistantId,
  items,
  onSend,
  onClose,
  onStop,
  onRetry,
  onTryAgain,
  onHandover,
  contactHref,
}: ChatWindowProps) {
  const assistant = ASSISTANTS[assistantId];
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<MessageListHandle>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const nearBottom = useRef(true);
  const titleId = useId();

  useDialog(dialogRef, { modal: isMobile, onClose, initialFocus: inputRef });

  // Keep the newest message in view, unless the person has scrolled up to read
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && nearBottom.current) el.scrollTop = el.scrollHeight;
  }, [items]);

  // Handover: the same window changes assistant (name, colour, icon, accessible
  // name). The button that was pressed is gone, so focus goes to the text field.
  const prevAssistant = useRef(assistantId);
  useEffect(() => {
    if (prevAssistant.current === assistantId) return;
    prevAssistant.current = assistantId;
    nearBottom.current = true;
    inputRef.current?.focus();
  }, [assistantId]);

  // After Stop / Retry / Try again the button disappears: move focus to the text field first
  const thenFocusInput = (action?: (id: string) => void) => (id: string) => {
    inputRef.current?.focus();
    action?.(id);
  };

  return (
    <dialog ref={dialogRef} className={`lumen-chat-window lumen-chat-window--${assistant.id}`} aria-labelledby={titleId}>
      <AssistantContext.Provider value={assistant}>
        <div className="lumen-chat-window__frame">
          {/* A div, not <header>: inside the dialog a <header> would be a second "banner" landmark on the host page */}
          <div className="lumen-chat-header">
            <span className="lumen-chat-header__icon" aria-hidden="true">
              <AssistantIcon id={assistant.id} />
            </span>
            <div className="lumen-chat-header__text">
              <h2 id={titleId} className="lumen-chat-header__name">
                {assistant.name}
              </h2>
              <p className="lumen-chat-header__tagline">{assistant.tagline}</p>
            </div>
            <button type="button" className="lumen-icon-button" aria-label="Close chat" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>

          {/* Focusable so keyboard users can scroll the history with arrow keys */}
          <div
            ref={scrollRef}
            className="lumen-chat-window__scroll"
            role="region"
            aria-label="Conversation history"
            tabIndex={0}
            onScroll={(e) => {
              const el = e.currentTarget;
              nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
            }}
          >
            <MessageList
              ref={listRef}
              items={items}
              contactHref={contactHref}
              onStop={thenFocusInput(onStop)}
              onRetry={thenFocusInput(onRetry)}
              onTryAgain={thenFocusInput(onTryAgain)}
              onHandover={onHandover}
            />
          </div>

          <div className="lumen-chat-window__footer">
            <MessageInput
              ref={inputRef}
              busy={isBusy(items)}
              onSend={(text) => {
                nearBottom.current = true;
                onSend(text);
              }}
              onBlockedSend={(reason) => listRef.current?.announce(reason)}
            />
          </div>
        </div>
      </AssistantContext.Provider>
    </dialog>
  );
}
