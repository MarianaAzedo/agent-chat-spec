import { useEffect, useRef, useState } from 'react';
import type { ChoosableAssistantId } from '../assistant/assistants';
import { ChatLauncher } from '../ChatLauncher/ChatLauncher';
import { EntryMenu } from '../EntryMenu/EntryMenu';
import { ChatWindow, type ChatWindowProps } from '../ChatWindow/ChatWindow';

/** The conversation for one assistant, supplied by the app (or a demo script) */
export type Conversation = Pick<ChatWindowProps, 'items' | 'onSend' | 'onStop' | 'onRetry' | 'onTryAgain'>;

export type ChatWidgetProps = {
  conversations: Record<ChoosableAssistantId, Conversation>;
  /** Called when the customer picks an option, before the window opens (start a fresh conversation here) */
  onStart?: (assistant: ChoosableAssistantId) => void;
  contactHref?: string;
};

type View = 'closed' | 'menu' | ChoosableAssistantId;

/**
 * The whole chat entry point: launcher → entry menu → chat window.
 * Owns where focus goes: closing the menu or window returns focus to the launcher.
 */
export function ChatWidget({ conversations, onStart, contactHref }: ChatWidgetProps) {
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

      {windowOpen && <ChatWindow assistant={view} {...conversations[view]} onClose={close} contactHref={contactHref} />}
    </>
  );
}
