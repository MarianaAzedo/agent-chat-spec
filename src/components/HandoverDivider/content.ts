/*
 * Fixed wording for handing over between assistants.
 *
 * Rules:
 * - Never switch without the customer's consent: offer first.
 * - Name the other assistant, and say the question comes along,
 *   so the customer never has to repeat it.
 */
export const HANDOVER_COPY = {
  offer: (topic: string, assistant: string) =>
    `${topic} is something ${assistant} can help with. Want me to open it? I’ll pass on your question.`,
  open: (assistant: string) => `Open ${assistant}`,
  declined: 'No problem. What else can I help with?',
  divider: (assistant: string) => `You’re now chatting with ${assistant}`,
};

/** What the live region says, once, when the new assistant takes over. */
export const handoverText = (assistant: string) => `${HANDOVER_COPY.divider(assistant)}.`;
