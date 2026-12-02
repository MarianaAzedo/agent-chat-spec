import type { MessageStatus } from '../MessageBubble';
import { caseHandoffText } from '../CaseHandoff/content';
import { billSummaryText } from '../BillSummary/content';
import { handoverText } from '../HandoverDivider/content';
import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';

/* ------------------------------------------------------------------ */
/* Data model: one entry per thing shown in the conversation           */
/* ------------------------------------------------------------------ */

/** A link shown under an agent reply, e.g. "Pay online". Links go somewhere; actions inside the chat stay out. */
export type MessageLink = { label: string; href: string };

/** An offer to continue with the other assistant, carrying the customer's question */
export type HandoverOffer = { to: ChoosableAssistantId; question: string };

export type ChatItem =
  | { id: string; type: 'message'; author: 'customer'; text: string; timestamp?: string; status?: MessageStatus }
  | { id: string; type: 'message'; author: 'agent'; text: string; timestamp?: string; streaming?: boolean; stopped?: boolean; links?: MessageLink[]; handover?: HandoverOffer }
  | { id: string; type: 'typing' }
  | { id: string; type: 'agent-error' }
  | { id: string; type: 'case-handoff'; caseNumber: string; email?: string; timestamp?: string }
  | { id: string; type: 'handover'; to: ChoosableAssistantId }
  | { id: string; type: 'bill-summary'; amount: string; period: string; dueDate: string; payHref: string; timestamp?: string };

/* ------------------------------------------------------------------ */
/* What to announce: compare the previous items with the new ones      */
/* ------------------------------------------------------------------ */

export const ANNOUNCE = {
  typing: (assistant: string) => `${assistant} is typing.`,
  stopped: 'Response stopped.',
  failed: 'Message not sent.',
  agentError: 'Something went wrong on our side. You can try again or contact us.',
  agentSaid: (assistant: string, text: string) => `${assistant} said: ${text}`,
};

/**
 * Returns the announcements for a change from `prev` to `next`.
 * Only state changes are announced. Streaming text updates are ignored
 * until the message finishes, so screen readers never read word by word.
 */
export function getAnnouncements(prev: ChatItem[], next: ChatItem[], assistant = 'Lumen assistant'): string[] {
  const before = new Map(prev.map((item) => [item.id, item]));
  const out: string[] = [];

  for (const item of next) {
    const old = before.get(item.id);

    switch (item.type) {
      case 'typing':
        if (!old) out.push(ANNOUNCE.typing(assistant));
        break;

      case 'agent-error':
        if (!old) out.push(ANNOUNCE.agentError);
        break;

      case 'case-handoff':
        if (!old) out.push(ANNOUNCE.agentSaid(assistant, caseHandoffText(item.caseNumber, item.email)));
        break;

      case 'handover':
        // Once, when the new assistant takes over
        if (!old) out.push(handoverText(ASSISTANTS[item.to].name));
        break;

      case 'bill-summary':
        // Once, when it appears: the amount and the due date
        if (!old) out.push(ANNOUNCE.agentSaid(assistant, billSummaryText(item.amount, item.dueDate)));
        break;

      case 'message': {
        if (item.author === 'customer') {
          const oldStatus = old?.type === 'message' && old.author === 'customer' ? old.status : undefined;
          if (item.status === 'failed' && oldStatus !== 'failed') out.push(ANNOUNCE.failed);
          break;
        }
        const wasStreaming = old?.type === 'message' && old.author === 'agent' && old.streaming;
        if (item.streaming) break; // still arriving: stay quiet
        if (item.stopped) {
          if (wasStreaming) out.push(ANNOUNCE.stopped);
          break;
        }
        if (!old || wasStreaming) out.push(ANNOUNCE.agentSaid(assistant, item.text));
        break;
      }
    }
  }
  return out;
}
