import { AgentAvatar } from '../MessageBubble/AgentAvatar';
import { AlertIcon, RetryIcon } from '../icons/icons';
import '../MessageBubble/MessageBubble.css';
import '../shared/shared.css';
import './AgentError.css';

export type AgentErrorProps = {
  /** Ask the assistant to answer again */
  onTryAgain?: () => void;
  /** Where "Contact us" goes (a page, a mailto:, a tel:) */
  contactHref: string;
};

/**
 * Shown by the chat client when the assistant could not produce an answer.
 * "Try again" is a button (it does something here); "Contact us" is a link (it goes somewhere).
 * Renders an `<li>`; place it inside MessageList.
 */
export function AgentError({ onTryAgain, contactHref }: AgentErrorProps) {
  return (
    <li className="lumen-msg lumen-msg--agent">
      <AgentAvatar />
      <div className="lumen-msg__body">
        <div className="lumen-msg__bubble lumen-agent-error">
          <p className="lumen-agent-error__title">
            <span className="lumen-agent-error__icon">
              <AlertIcon />
            </span>
            Something went wrong on our side.
          </p>
          <p className="lumen-agent-error__text">You can try again, or contact our team for help.</p>
          <div className="lumen-agent-error__actions">
            <button type="button" className="lumen-action lumen-action--neutral" onClick={onTryAgain}>
              <RetryIcon />
              Try again
            </button>
            <a className="lumen-link" href={contactHref}>
              Contact us
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}
