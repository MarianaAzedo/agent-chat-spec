import { useId, type ReactNode } from 'react';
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
};

type AgentProps = BaseProps & {
  author: 'agent';
  status?: never;
  onRetry?: never;
};

export type MessageBubbleProps = CustomerProps | AgentProps;

const authorLabel = {
  customer: 'You said:',
  agent: 'Lumen assistant said:',
} as const;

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
 * One chat message. Renders an `<li>`, so place it inside a list
 * (for example `<ul className="lumen-message-list">`).
 */
export function MessageBubble(props: MessageBubbleProps) {
  const { author, children, timestamp } = props;
  const status = author === 'customer' ? props.status : undefined;
  const onRetry = author === 'customer' ? props.onRetry : undefined;
  const errorId = useId();

  const time = timestamp ? formatTime(timestamp) : null;
  const showMeta = time || (status && status !== 'failed');

  return (
    <li className={`lumen-msg lumen-msg--${author}`}>
      {author === 'agent' && (
        <span className="lumen-msg__avatar" aria-hidden="true">
          L
        </span>
      )}

      <div className="lumen-msg__body">
        <div className="lumen-msg__bubble">
          <span className="lumen-visually-hidden">{authorLabel[author]} </span>
          {children}
        </div>

        {showMeta && (
          <div className="lumen-msg__meta">
            {time && <time dateTime={time.dateTime}>{time.text}</time>}
            {status && status !== 'failed' && <span>{statusLabel[status]}</span>}
          </div>
        )}

        {status === 'failed' && (
          <div className="lumen-msg__error">
            <span id={errorId}>Message not sent.</span>
            <button type="button" className="lumen-msg__retry" onClick={onRetry} aria-describedby={errorId}>
              Retry
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
