import { AgentAvatar } from '../MessageBubble/AgentAvatar';
import { useAssistant } from '../assistant/assistantContext';
import { ExternalLinkIcon } from '../icons/icons';
import { BILL_COPY } from './content';
import '../MessageBubble/MessageBubble.css';
import '../shared/shared.css';
import './BillSummary.css';

export type BillSummaryProps = {
  /** Formatted amount, e.g. "€84.20" */
  amount: string;
  /** e.g. "1 Nov to 30 Nov" */
  period: string;
  /** e.g. "15 January" */
  dueDate: string;
  /** The secure payment page in the online account. Opens in a new tab. */
  payHref: string;
  timestamp?: string;
};

/**
 * The assistant shows the customer's last bill, with one action: pay it in
 * the online account. Leaving the chat to complete a task is allowed; choices
 * inside the conversation stay in words (see Decisions 1 and 15).
 * Wording is fixed in ./content.ts. Renders an `<li>`; place it inside MessageList.
 */
export function BillSummary({ amount, period, dueDate, payHref, timestamp }: BillSummaryProps) {
  const assistant = useAssistant();

  return (
    <li className="lumen-msg lumen-msg--agent">
      <AgentAvatar />
      <div className="lumen-msg__body">
        <div className="lumen-msg__bubble lumen-bill">
          <span className="lumen-visually-hidden">{assistant.name} said: </span>

          <div className="lumen-bill__summary">
            <p className="lumen-bill__amount-text">
              <span className="lumen-bill__label">{BILL_COPY.title} </span>
              <strong className="lumen-bill__amount">{amount}</strong>
            </p>
            <dl className="lumen-bill__details">
              <div>
                <dt>{BILL_COPY.periodLabel}</dt>
                <dd>{period}</dd>
              </div>
              <div>
                <dt>{BILL_COPY.dueLabel}</dt>
                <dd>{dueDate}</dd>
              </div>
            </dl>
          </div>

          {/* A link, not a button: it goes somewhere (the online account) */}
          <a
            className="lumen-bill__pay"
            href={payHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={BILL_COPY.payName(amount)}
          >
            {BILL_COPY.pay}
            <ExternalLinkIcon />
          </a>

          <p className="lumen-bill__safety">{BILL_COPY.safety}</p>
        </div>

        {timestamp && (
          <div className="lumen-msg__meta">
            <time>{timestamp}</time>
          </div>
        )}
      </div>
    </li>
  );
}
