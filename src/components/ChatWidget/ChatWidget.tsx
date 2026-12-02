import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { ChoosableAssistantId } from '../assistant/assistants';
import { ChatLauncher } from '../ChatLauncher/ChatLauncher';
import { EntryMenu } from '../EntryMenu/EntryMenu';
import { ChatWindow, type ChatWindowProps } from '../ChatWindow/ChatWindow';
import type { HandoverOffer } from '../MessageList/announcements';

/** The conversation for one assistant, supplied by the app (or a demo script) */
export type Conversation = Pick<ChatWindowProps, 'items' | 'onSend' | 'onStop' | 'onRetry' | 'onTryAgain'>;

export type ChatWidgetProps = {
  conversations: Record<ChoosableAssistantId, Conversation>;
  /** Called when the customer picks an option, before the window opens (start a fresh conversation here) */
  onStart?: (assistant: ChoosableAssistantId) => void;
  /**
   * The customer agreed to continue with the other assistant. Start its
   * conversation here, carrying the question over; the window then switches.
   */
  onHandover?: (offer: HandoverOffer & { from: ChoosableAssistantId }) => void;
  contactHref?: string;
  /** Gives the app `handOver(offer)`, for consent given in words ("yes") rather than the button */
  ref?: Ref<ChatWidgetHandle>;
};

export type ChatWidgetHandle = { handOver: (offer: HandoverOffer) => void };

type View = 'closed' | 'menu' | ChoosableAssistantId;

/**
 * The whole chat entry point: launcher → entry menu → chat window.
 * Owns where focus goes: closing the menu or window returns focus to the launcher.
 */
export function ChatWidget({ conversations, onStart, onHandover, contactHref, ref }: ChatWidgetProps) {
  const [view, setView] = useState<View>('closed');
  const launcherRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  // Runs after the launcher is visible again, so focus can land on it
  useEffect(() => {
    if (view === 'closed' && returnFocus.current) {
      returnFocus.current = false;
      launcherRef.current?.focus();
    }
  }, [view]);

  const close = () => {
    returnFocus.current = true;
    setView('closed');
  };

  const windowOpen = view === 'sales' || view === 'support';

  // Only from an open window, and only to the other assistant
  const handOver = (offer: HandoverOffer) => {
    if (!windowOpen || offer.to === view) return;
    onHandover?.({ ...offer, from: view });
    setView(offer.to);
  };
  const handOverRef = useRef(handOver);
  handOverRef.current = handOver;
  useImperativeHandle(ref, () => ({ handOver: (offer) => handOverRef.current(offer) }), []);

  return (
    <>
      <ChatLauncher ref={launcherRef} expanded={view !== 'closed'} hidden={windowOpen} onClick={() => setView('menu')} />

      {view === 'menu' && (
        <EntryMenu
          onClose={close}
          onChoose={(assistant) => {
            onStart?.(assistant);
            setView(assistant);
          }}
        />
      )}

      {/* One window for both assistants, so a handover keeps it open and focus in it */}
      {windowOpen && (
        <ChatWindow
          assistant={view}
          {...conversations[view]}
          onClose={close}
          onHandover={onHandover ? handOver : undefined}
          contactHref={contactHref}
        />
      )}
    </>
  );
}
