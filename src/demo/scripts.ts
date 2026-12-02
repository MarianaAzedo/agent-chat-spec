/* DEMO ONLY. Sample conversations for Storybook. */
import type { ChatItem } from '../components/MessageList/announcements';
import type { ScriptStep } from './useScriptedAgent';

/** Lumen Plans: switching, ends in a case */
export const SALES_SCRIPT: ScriptStep[] = [
  {
    reply:
      'Happy to help. Are you switching your home to Lumen from another supplier, or moving to a different Lumen plan? You can type your answer in your own words.',
  },
  {
    reply:
      'Thanks. Your address has two meters, so our switching team needs to check them before you can switch. I can’t do that in this chat, so I’ll open a case for them.',
    openCase: { caseNumber: '00482913', email: 'alex@example.com' },
  },
];

export const SALES_HISTORY: ChatItem[] = [
  { id: 'h1', type: 'message', author: 'customer', text: 'What’s the cheapest plan for a small apartment?', status: 'sent', timestamp: '10:42' },
  {
    id: 'h2',
    type: 'message',
    author: 'agent',
    text: 'Lumen Fixed Saver is usually the cheapest for small homes: about €68 a month for a one-bedroom apartment. Want me to compare it with your current plan?',
    timestamp: '10:42',
  },
];

/** Lumen Support: account help */
export const SUPPORT_SCRIPT: ScriptStep[] = [
  { reply: 'You can change your payment date in your account under Payments. Is there anything else I can help with?' },
];

export const SUPPORT_HISTORY: ChatItem[] = [
  { id: 'h1', type: 'message', author: 'customer', text: 'When is my next bill due?', status: 'sent', timestamp: '09:15' },
  {
    id: 'h2',
    type: 'message',
    author: 'agent',
    text: 'Your next bill is due on 14 December. It will be about €84.20, paid by direct debit.',
    timestamp: '09:15',
  },
];
