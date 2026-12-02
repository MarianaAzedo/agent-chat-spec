import { useId, type ReactNode } from 'react';
import { AgentAvatar } from './AgentAvatar';
import { useAssistant } from '../assistant/assistantContext';
import { RetryIcon, StopIcon } from '../icons/icons';
import '../shared/shared.css';
import './MessageBubble.css';

export type MessageStatus = 'sending' | 'sent' | 'failed';

type BaseProps = {
  /** The message text */
  children: ReactNode;
  /** When the message was sent. A Date is formatted as a local time; a string is shown as-is. */
  timestamp?: Date | string;
};

type CustomerProps = BaseProps & {
  author: 'customer';
  /** Delivery status (customer messages only) */
  status?: MessageStatus;
  /** Called when the person presses Retry on a failed message */
  onRetry?: () => void;
  streaming?: never;
  stopped?: never;
  onStop?: never;
  links?: never;
  action?: never;
};

type AgentProps = BaseProps & {
  author: 'agent';
  /** The reply is still arriving word by word. Shows a Stop button. */
  streaming?: boolean;
  /** The person stopped the reply before it finished. */
  stopped?: boolean;
  /** Called when the person presses Stop while streaming */
  onStop?: () => void;
  /**
   * Links under the reply, e.g. "Pay online". Shown once the reply has
   * finished, so they don't appear mid-sentence. Links only: things that go
   * somewhere. Never use them for payment or personal details in the chat.
   */
  links?: { label: string; href: string }[];
  /**
   * One action button under the reply, e.g. "Open Lumen Support". Shown once
   * the reply has finished. An action, never a choice (see Decisions 15 and 16).
   */
  action?: { label: string; icon?: ReactNode; onClick: () => void };
  status?: never;
  onRetry?: never;
};

export type MessageBubbleProps = CustomerProps | AgentProps;


const statusLabel: Record<Exclude<MessageStatus, 'failed'>, string> = {
  sending: 'Sending…',
  sent: 'Sent',
};

function formatTime(timestamp: Date | string) {
  if (typeof timestamp === 'string') return { text: timestamp, dateTime: undefined };
  return {
    text: timestamp.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
    dateTime: timestamp.toISOString(),
  };
}

/**
 * One chat message. Renders an `<li>`, so place it inside MessageList
 * (or another `<ul>`).
 */
export function MessageBubble(props: MessageBubbleProps) {
  const { author, children, timestamp } = props;
  const isAgent = author === 'agent';
  const status = isAgent ? undefined : props.status;
  const streaming = isAgent ? props.streaming : false;
  const stopped = isAgent ? props.stopped && !props.streaming : false;
  const finished = isAgent && !streaming && !stopped;
  const links = finished ? (props.links ?? []) : [];
  const action = finished ? props.action : undefined;
  const errorId = useId();
  const assistant = useAssistant();
  const authorLabel = isAgent ? `${assistant.name} said:` : 'You said:';

  const time = timestamp ? formatTime(timestamp) : null;
  const statusText = status && status !== 'failed' ? statusLabel[status] : stopped ? 'Stopped' : null;

  return (
    <li className={`lumen-msg lumen-msg--${author}`}>
      {isAgent && <AgentAvatar />}

      <div className="lumen-msg__body">
        {/* aria-busy tells assistive tech this text is still changing */}
        <div className="lumen-msg__bubble" aria-busy={streaming || undefined}>
          <span className="lumen-visually-hidden">{authorLabel} </span>
          {children}
          {links.length > 0 && (
            <span className="lumen-msg__links">
              {links.map((link) => (
                <a key={link.href} className="lumen-link" href={link.href}>
                  {link.label}
                </a>
              ))}
            </span>
          )}
        </div>

        {(time || statusText) && (
          <div className="lumen-msg__meta">
            {time && <time dateTime={time.dateTime}>{time.text}</time>}
            {statusText && <span>{statusText}</span>}
          </div>
        )}

        {streaming && (
          <div className="lumen-msg__actions">
            <button type="button" className="lumen-action lumen-action--neutral" onClick={isAgent ? props.onStop : undefined}>
              <StopIcon />
              Stop<span className="lumen-visually-hidden"> response</span>
            </button>
          </div>
        )}

        {action && (
          <div className="lumen-msg__actions">
            <button type="button" className="lumen-action lumen-action--neutral" onClick={action.onClick}>
              {action.icon}
              {action.label}
            </button>
          </div>
        )}

        {status === 'failed' && (
          <div className="lumen-msg__error">
            <span id={errorId}>Message not sent.</span>
            <button
              type="button"
              className="lumen-action lumen-action--danger"
              onClick={isAgent ? undefined : props.onRetry}
              aria-describedby={errorId}
            >
              <RetryIcon />
              Retry
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
