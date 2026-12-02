/*
 * Fixed wording for the bill summary.
 *
 * Rules:
 * - Payment always happens in the online account, never in the chat.
 * - Never ask for card or bank details.
 * - The pay link's accessible name starts with its visible text (WCAG 2.5.3
 *   Label in Name), so voice control users can say what they see.
 */
export const BILL_COPY = {
  title: 'Your last bill',
  periodLabel: 'Bill period',
  dueLabel: 'Due',
  pay: 'Click to pay',
  payName: (amount: string) => `Click to pay ${amount} in your online account, opens in a new tab`,
  safety: 'Payment is made securely in your online account. Never share card details in this chat.',
};

/** What the live region says, once: the amount and the due date. */
export function billSummaryText(amount: string, dueDate: string): string {
  return `${BILL_COPY.title}: ${amount}, due on ${dueDate}.`;
}
