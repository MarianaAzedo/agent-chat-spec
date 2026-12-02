import type { Ref } from 'react';
import { ChatIcon } from '../icons/icons';
import '../shared/shared.css';
import './ChatLauncher.css';

export type ChatLauncherProps = {
  onClick: () => void;
  /** True while the entry menu or chat window is open */
  expanded: boolean;
  /** Hidden while the chat window is open (the window takes its place) */
  hidden?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

/** Floating "Ask me anything" button, bottom right. Opens the entry menu. */
export function ChatLauncher({ onClick, expanded, hidden, ref }: ChatLauncherProps) {
  return (
    <button
      ref={ref}
      type="button"
      className="lumen-launcher"
      aria-haspopup="dialog"
      aria-expanded={expanded}
      hidden={hidden}
      onClick={onClick}
    >
      <ChatIcon />
      <span>Ask me anything</span>
    </button>
  );
}
