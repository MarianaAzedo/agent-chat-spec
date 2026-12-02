/*
 * DEMO ONLY. What the fake assistants say. Simple keyword matching, so people
 * can play with the stories; the real agent platform replaces all of this.
 *
 * Content rules (same as the real assistants):
 * - Fictional data, prices in euros.
 * - "case" and "case number" only; the case handoff adds the reply time.
 * - Never a phone number: point to the contact form.
 * - Never ask for card or bank details in the chat: payments happen online.
 * - Links go under a reply. No buttons inside the chat.
 */
import type { ChatItem } from '../components/MessageList/announcements';
import { ASSISTANTS, type ChoosableAssistantId } from '../components/assistant/assistants';
import { HANDOVER_COPY } from '../components/HandoverDivider/content';
import type { AgentBrain, AgentReply } from './useScriptedAgent';

/* ------------------------------------------------------------------ */
/* A tiny conversation engine                                          */
/* ------------------------------------------------------------------ */

/** What the assistant says now, and what it's waiting for next (if anything). */
type Turn = { replies: AgentReply[]; next?: Step };

/** A point in a journey where the assistant is waiting for an answer. */
type Step = {
  /** The turn if the text answers this step, or null if it doesn't */
  answer: (text: string) => Turn | null;
  /** The text wasn't an answer (or a new topic): explain and ask again */
  retry: (text: string) => Turn;
};

/** `start` gets what the customer typed, as typed (for handovers) */
type Topic = { match: RegExp; start: (said: string) => Turn };

type TextReply = Extract<AgentReply, { text: string }>;
const say = (text: string, extra: Omit<TextReply, 'text'> = {}): AgentReply => ({ text, ...extra });

const ANYTHING_ELSE = say('Is there anything else I can help with?');
const YES = /^(yes|yeah|yep|yup|sure|ok|okay|please|go ahead|do it|y)\b|\byes\b|\bplease do\b/;
const NO = /^(no|nope|nah|not now|not really|n)\b|\bno thanks\b|\bdon't\b/;
const CLOSER = /^(no|nope|nah|that's all|thats all|nothing|all good|thanks|thank you|cheers|bye|goodbye)\b/;

/** Lower case, curly apostrophes made straight, so patterns stay simple. */
const normalise = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").trim();

/** Topic first, then the open step; anything else gets the fallback. */
function createBrain(topics: Topic[], fallback: AgentReply): AgentBrain {
  let waiting: Step | undefined;
  const go = (turn: Turn) => {
    waiting = turn.next;
    return turn.replies;
  };

  return (raw) => {
    const text = normalise(raw);
    // 1. An answer to the question we just asked
    const answered = waiting?.answer(text);
    if (answered) return go(answered);
    // 2. A new topic (customers change their minds)
    const topic = topics.find((t) => t.match.test(text));
    if (topic) return go(topic.start(raw.trim()));
    // 3. Not an answer: explain and ask again
    if (waiting) return go(waiting.retry(text));
    // 4. Wrapping up
    if (CLOSER.test(text)) return go({ replies: [say('You’re welcome. If you need anything else, I’m here.')] });
    // 5. Didn't understand: say what we can help with, in a sentence
    return go({ replies: [fallback] });
  };
}

/** A yes/no question. Anything unclear asks again, plainly. */
function yesNo(onYes: () => Turn, onNo: () => Turn, question: string): Step {
  return {
    answer: (text) => (YES.test(text) ? onYes() : NO.test(text) ? onNo() : null),
    retry: () => ({ replies: [say(`Sorry, I didn’t catch that. ${question} You can answer yes or no.`)], next: yesNo(onYes, onNo, question) }),
  };
}

/**
 * A topic the other assistant handles: offer to hand over, with consent.
 * "Yes" (typed, or the Open button) switches and carries the question over.
 */
function handoverTo(to: ChoosableAssistantId, topic: string) {
  return (said: string): Turn => {
    const offer = { to, question: said };
    const name = ASSISTANTS[to].name;
    return {
      replies: [say(HANDOVER_COPY.offer(topic, name), { handover: offer })],
      next: yesNo(
        () => ({ replies: [{ handOver: offer }] }),
        () => ({ replies: [say(HANDOVER_COPY.declined)] }),
        `Want me to open ${name}?`,
      ),
    };
  };
}

/* ------------------------------------------------------------------ */
/* Lumen Support                                                       */
/* ------------------------------------------------------------------ */

const ACCOUNT = { balance: '€84.20', period: '1 Nov to 30 Nov', due: '15 January', email: 'alex@example.com' };

// The card says how to pay (online, never card details in the chat)
const payBill = (): Turn => ({
  replies: [
    { bill: { amount: ACCOUNT.balance, period: ACCOUNT.period, dueDate: ACCOUNT.due, payHref: '#pay-online' } },
    ANYTHING_ELSE,
  ],
});

const MAX_READING_ATTEMPTS = 3;

/** Asks for the electricity reading and checks it: 5 to 6 digits. */
function meterReading(intro = 'Sure.'): Turn {
  return {
    replies: [say(`${intro} What’s the reading on your electricity meter? Type the numbers from left to right, for example 04512.`)],
    next: readingStep(0),
  };
}

function readingStep(failures: number): Step {
  const check = (text: string): Turn => {
    // Numbers only; spaces between digits are fine ("045 12")
    const digits = (text.match(/\d[\d\s]*/g) ?? []).join('').replace(/\s/g, '');
    if (digits.length >= 5 && digits.length <= 6) {
      return {
        replies: [
          say(`Thanks, I’ve submitted ${digits} for your electricity meter. It will be used for your next bill, on ${ACCOUNT.due}.`),
          ANYTHING_ELSE,
        ],
      };
    }

    const failed = failures + 1;
    if (failed >= MAX_READING_ATTEMPTS) {
      return {
        replies: [
          say(
            'I still can’t take that reading, sorry. You can submit it online instead, or send us a message using the contact form and we’ll help.',
            { links: [{ label: 'Submit online', href: '#submit-reading' }, { label: 'Contact form', href: '#contact' }] },
          ),
          ANYTHING_ELSE,
        ],
      };
    }

    const problem = !digits
      ? 'I couldn’t find a number in that.'
      : digits.length < 5
        ? `That reading has ${digits.length} digits, but your meter shows 5 or 6. Include any zeros at the start, like 04512.`
        : `That reading has ${digits.length} digits, but your meter shows 5 or 6. Leave out any numbers in red or after a decimal point.`;
    return {
      replies: [say(`${problem} ${digits ? 'Please type it again.' : 'Please type the reading as numbers only, for example 04512.'}`)],
      next: readingStep(failed),
    };
  };

  return {
    // Anything with digits is an attempt at a reading
    answer: (text) => (/\d/.test(text) ? check(text) : null),
    // No digits and not a new topic: that's also a failed attempt
    retry: check,
  };
}

const ESTIMATED = /estimat|guess/;
const USED_MORE = /used more|use more|more energy|more than usual|not sure|unsure|don't know|dont know|no idea|maybe|^more\b/;

const highBillQuestion = 'Was your last bill based on an estimated reading, or do you think you’ve used more energy than usual?';

function highBill(): Turn {
  return { replies: [say(`Sorry to hear that. ${highBillQuestion}`)], next: highBillStep() };
}

function highBillStep(): Step {
  return {
    answer: (text) => {
      if (ESTIMATED.test(text)) {
        const question = 'Would you like to submit a reading now?';
        return {
          replies: [
            say(`An estimated bill uses a guess of your usage, so it can be higher than what you used. If you send us an actual meter reading, we’ll use it to correct your bill. ${question}`),
          ],
          next: yesNo(
            () => meterReading('Great.'),
            () => ({
              replies: [say('No problem. You can submit a reading online at any time.', { links: [{ label: 'Submit online', href: '#submit-reading' }] }), ANYTHING_ELSE],
            }),
            question,
          ),
        };
      }
      if (USED_MORE.test(text)) {
        const question = 'If you’d still like us to check it, I can open a case for our billing team to review your bill. Would you like me to do that?';
        return {
          replies: [
            say('Usage usually goes up in winter: heating, lights on for longer evenings, and electric heaters or tumble dryers use a lot of energy.'),
            say(question),
          ],
          next: yesNo(
            () => ({
              replies: [say('OK, I’ll open a case for our billing team to review your bill.', { openCase: { caseNumber: '00519274', email: ACCOUNT.email } })],
            }),
            () => ({ replies: [say('No problem. Is there anything else I can help with?')] }),
            'Would you like me to open a case to review your bill?',
          ),
        };
      }
      return null;
    },
    retry: () => ({
      replies: [say(`Sorry, I didn’t quite get that. ${highBillQuestion} If you’re not sure, that’s fine, just say so.`)],
      next: highBillStep(),
    }),
  };
}

const caseUpdate = (): Turn => ({
  replies: [
    say('I can see your case 00519274 is open, and our billing team is working on it. We’ll reply within 3 working days of when it was opened, by email.'),
    ANYTHING_ELSE,
  ],
});

const SUPPORT_TOPICS: Topic[] = [
  // Before "pay": "my bill is too high" is about the amount, not paying it
  { match: /high|too much|expensive|went up|gone up|so big|why is my bill|increase/, start: highBill },
  { match: /meter|reading|read my|submit/, start: () => meterReading() },
  { match: /\bpay|balance|owe|last bill|how much is my bill/, start: payBill },
  { match: /\bcase\b|update on/, start: caseUpdate },
  // Lumen Plans topics: offer to hand over
  { match: /switch|sign up|join lumen|move to lumen/, start: handoverTo('sales', 'Switching to Lumen') },
  { match: /new plan|change (my )?plan|different plan/, start: handoverTo('sales', 'Changing to a new plan') },
  { match: /compar|cheaper plan|\bplans\b|tariff/, start: handoverTo('sales', 'Comparing plans') },
];

const SUPPORT_FALLBACK = say(
  'I can help you pay a bill, submit a meter reading, or understand a bill that’s higher than usual. Which of these is closest to what you need?',
);

export const createSupportAgent = () => createBrain(SUPPORT_TOPICS, SUPPORT_FALLBACK);

/* ------------------------------------------------------------------ */
/* Lumen Plans (sales)                                                 */
/* ------------------------------------------------------------------ */

function switchToLumen(): Turn {
  return {
    replies: [
      say('Happy to help. Are you switching your home to Lumen from another supplier, or moving to a different Lumen plan? You can type your answer in your own words.'),
    ],
    next: {
      answer: (text) => {
        if (/supplier|another|other company|from|new customer|not with/.test(text)) {
          return {
            replies: [
              say('Thanks. Your address has two meters, so our switching team needs to check them before you can switch. I can’t do that in this chat, so I’ll open a case for them.', {
                openCase: { caseNumber: '00482913', email: 'alex@example.com' },
              }),
            ],
          };
        }
        if (/lumen|plan|different|already|change/.test(text)) {
          return {
            replies: [
              say('You can move to a different Lumen plan in your online account, under My plan. Your new price starts from your next bill.', {
                links: [{ label: 'Change plan', href: '#change-plan' }],
              }),
              ANYTHING_ELSE,
            ],
          };
        }
        return null;
      },
      retry: () => ({
        replies: [say('Sorry, I didn’t quite get that. Are you coming to Lumen from another supplier, or are you already with Lumen and want a different plan?')],
        next: switchToLumen().next,
      }),
    },
  };
}

function comparePlans(): Turn {
  const question = 'Would you like to switch to Lumen?';
  return {
    replies: [
      say(
        'We have three plans. Fixed Saver is about €68 a month, with one price per unit for 12 months. Smart Flex is about €74 a month, with cheaper rates at night if you have a smart meter. Green 100 is about €81 a month, for 100% renewable electricity. These are typical costs for a one-bedroom apartment.',
      ),
      say(question),
    ],
    next: yesNo(switchToLumen, () => ({ replies: [say('No problem. Is there anything else I can help with?')] }), question),
  };
}

function renewContract(): Turn {
  const question = 'Would you like me to compare our plans before you decide?';
  return {
    replies: [
      say('Your Fixed Saver contract ends on 28 February. You can renew online and keep a fixed price for another 12 months.', {
        links: [{ label: 'Renew online', href: '#renew' }],
      }),
      say(question),
    ],
    next: yesNo(comparePlans, () => ({ replies: [say('No problem. Is there anything else I can help with?')] }), question),
  };
}

const SALES_TOPICS: Topic[] = [
  { match: /renew|contract|\bends?\b|ending|expir/, start: renewContract },
  { match: /compar|cheap|price|cost|plans|tariff|\brates?\b|green|renewable|smart flex|fixed saver/, start: comparePlans },
  { match: /switch|join|sign up|move to lumen|become a customer/, start: switchToLumen },
  // Lumen Support topics: offer to hand over
  { match: /high|too much|expensive|went up|gone up|why is my bill|increase/, start: handoverTo('support', 'Looking into a high bill') },
  { match: /meter|reading|read my/, start: handoverTo('support', 'Submitting a meter reading') },
  { match: /\bpay|balance|owe|last bill/, start: handoverTo('support', 'Paying a bill') },
  { match: /\bcase\b|update on/, start: handoverTo('support', 'Checking on a case') },
];

const SALES_FALLBACK = say(
  'I can help you compare our plans, switch to Lumen, or renew your contract. Which of these is closest to what you need?',
);

export const createSalesAgent = () => createBrain(SALES_TOPICS, SALES_FALLBACK);

/* ------------------------------------------------------------------ */
/* Earlier messages, for stories that open mid-conversation            */
/* ------------------------------------------------------------------ */

export const SALES_HISTORY: ChatItem[] = [
  { id: 'h1', type: 'message', author: 'customer', text: 'What’s the cheapest plan for a small apartment?', timestamp: '10:42', status: 'sent' },
  {
    id: 'h2',
    type: 'message',
    author: 'agent',
    text: 'Lumen Fixed Saver is usually the cheapest for small homes: about €68 a month for a one-bedroom apartment. Want me to compare it with your current plan?',
    timestamp: '10:42',
  },
];

export const SUPPORT_HISTORY: ChatItem[] = [
  { id: 'h1', type: 'message', author: 'customer', text: 'When is my next bill due?', timestamp: '09:15', status: 'sent' },
  {
    id: 'h2',
    type: 'message',
    author: 'agent',
    text: `Your next bill is due on ${ACCOUNT.due}. It will be about ${ACCOUNT.balance}, paid by direct debit.`,
    timestamp: '09:15',
  },
];
