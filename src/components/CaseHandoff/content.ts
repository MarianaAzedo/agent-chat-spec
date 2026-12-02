/*
 * Fixed wording for the case handoff. Lumen has no live agents, so escalation
 * always means opening a case.
 *
 * Rules:
 * - Always "case" and "case number". Never "ticket", "query" or "reference".
 * - Always "3 working days". Never hours, wait times or queues.
 * - Never "connecting you to a person".
 */
export const CASE_COPY = {
  opened: 'I’ve opened a case for you.',
  numberLabel: 'Case number:',
  replyTime: 'We’ll reply within 3 working days.',
  replyChannel: (email?: string) => (email ? `The reply will arrive by email at ${email}.` : 'The reply will arrive by email.'),
  nextStep: 'Is there anything else I can help with?',
  copy: 'Copy',
  copied: 'Copied',
  copiedAnnouncement: 'Case number copied.',
  copyFailedAnnouncement: 'Couldn’t copy. The case number is selected, so you can copy it yourself.',
};

/** The whole message as one sentence sequence, used for the screen reader announcement. */
export function caseHandoffText(caseNumber: string, email?: string): string {
  return [CASE_COPY.opened, `${CASE_COPY.numberLabel} ${caseNumber}.`, CASE_COPY.replyTime, CASE_COPY.replyChannel(email), CASE_COPY.nextStep].join(' ');
}
