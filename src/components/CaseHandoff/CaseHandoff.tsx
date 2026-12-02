import { useEffect, useRef, useState } from 'react';
import { AgentAvatar } from '../MessageBubble/AgentAvatar';
import { useAnnounce } from '../MessageList/announceContext';
import { useAssistant } from '../assistant/assistantContext';
import { CASE_COPY } from './content';
import { CopyIcon } from '../icons/icons';
import '../MessageBubble/MessageBubble.css';
import '../shared/shared.css';
import './CaseHandoff.css';

export type CaseHandoffProps = {
  /** e.g. "00482913" */
  caseNumber: string;
  /** Where the reply will be sent. If omitted, says "by email" without an address. */
  email?: string;
  timestamp?: string;
};

/**
 * The assistant tells the customer it opened a case.
 * Wording is fixed in ./content.ts so it always follows the case rules.
 * Renders an `<li>`; place it inside MessageList.
 */
export function CaseHandoff({ caseNumber, email, timestamp }: CaseHandoffProps) {
  const announce = useAnnounce();
  const assistant = useAssistant();
  const [copied, setCopied] = useState(false);
  const numberRef = useRef<HTMLElement>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(caseNumber);
      setCopied(true);
      announce(CASE_COPY.copiedAnnouncement);
      window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: select the number so the person can copy it themselves
      const node = numberRef.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
      announce(CASE_COPY.copyFailedAnnouncement);
    }
  }

  return (
    <li className="lumen-msg lumen-msg--agent">
      <AgentAvatar />
      <div className="lumen-msg__body">
        <div className="lumen-msg__bubble lumen-case">
          <span className="lumen-visually-hidden">{assistant.name} said: </span>
          <p>{CASE_COPY.opened}</p>

          <div className="lumen-case__number">
            <p className="lumen-case__number-text">
              <span className="lumen-case__label">{CASE_COPY.numberLabel} </span>
              <strong ref={numberRef} className="lumen-case__value">
                {caseNumber}
              </strong>
            </p>
            <button type="button" className="lumen-action lumen-action--neutral lumen-case__copy" onClick={copy}>
              <CopyIcon />
              {copied ? CASE_COPY.copied : CASE_COPY.copy}
              <span className="lumen-visually-hidden"> case number</span>
            </button>
          </div>

          <p>
            {CASE_COPY.replyTime} {CASE_COPY.replyChannel(email)}
          </p>
          <p>{CASE_COPY.nextStep}</p>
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
