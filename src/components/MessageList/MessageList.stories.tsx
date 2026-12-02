import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MessageList } from './MessageList';
import type { ChatItem } from './announcements';

/* ------------------------------------------------------------------ */
/* Sample content                                                      */
/* ------------------------------------------------------------------ */

const greeting: ChatItem = { id: 'a1', type: 'message', author: 'agent', text: "Hi, I'm the Lumen assistant. How can I help today?", timestamp: '10:41' };
const billQuestion: ChatItem = { id: 'c1', type: 'message', author: 'customer', text: 'My bill this month looks higher than usual.', timestamp: '10:42', status: 'sent' };
const BILL_ANSWER =
  'I can see your usage went up 18% in November, mostly in the evenings. Moving to our off-peak plan would save about €12 a month. Want me to walk you through it?';
const CLARIFYING =
  'I can help with that. Do you want to change your plan, or get help with a bill? You can type your answer in your own words.';
const DOUBLE_CHARGE_ANSWER =
  'I can see two payments of €84.20 on 3 November. I can’t refund payments in this chat, so I’ll open a case for our billing team to look into it.';
const CASE: ChatItem = { id: 'k1', type: 'case-handoff', caseNumber: '00482913', email: 'alex@example.com' };

const column: CSSProperties = {
  maxWidth: 480,
  border: 'var(--lumen-border-width-thin) solid var(--lumen-color-border)',
  borderRadius: 'var(--lumen-radius-lg)',
  overflow: 'hidden',
};

/* ------------------------------------------------------------------ */
/* Meta                                                                */
/* ------------------------------------------------------------------ */

const meta: Meta<typeof MessageList> = {
  title: 'Chat/MessageList',
  component: MessageList,
  args: {
    contactHref: '#contact',
    onRetry: fn(),
    onStop: fn(),
    onTryAgain: fn(),
    onAnnounce: fn(),
  },
  argTypes: {
    items: { control: 'object', description: 'Everything in the conversation, in order' },
    label: { control: 'text' },
    contactHref: { control: 'text' },
  },
};
export default meta;

type Story = StoryObj<typeof MessageList>;

const inColumn = (Story: () => ReactNode) => <div style={column}>{Story()}</div>;

/* ------------------------------------------------------------------ */
/* One story per state                                                 */
/* ------------------------------------------------------------------ */

export const Thinking: Story = {
  decorators: [inColumn],
  args: { items: [greeting, billQuestion, { id: 't1', type: 'typing' }] },
};

export const Streaming: Story = {
  decorators: [inColumn],
  args: {
    items: [greeting, billQuestion, { id: 'a2', type: 'message', author: 'agent', text: 'I can see your usage went up 18% in November, mostly in the', streaming: true }],
  },
};

export const StoppedResponse: Story = {
  decorators: [inColumn],
  args: {
    items: [greeting, billQuestion, { id: 'a2', type: 'message', author: 'agent', text: 'I can see your usage went up 18% in November, mostly in the', stopped: true }],
  },
};

/**
 * Not a special component: the agent platform can only send text, so the
 * question itself does the work. Name both options plainly, join them with
 * "or", and tell people they can answer in their own words.
 */
export const ClarifyingQuestion: Story = {
  decorators: [inColumn],
  args: {
    items: [
      greeting,
      { id: 'c1', type: 'message', author: 'customer', text: 'I need help with my account.', timestamp: '10:42', status: 'sent' },
      { id: 'a2', type: 'message', author: 'agent', text: CLARIFYING, timestamp: '10:42' },
      { id: 'c2', type: 'message', author: 'customer', text: 'Help with my bill please', timestamp: '10:43', status: 'sent' },
    ],
  },
};

export const AgentErrorState: Story = {
  name: 'Agent Error',
  decorators: [inColumn],
  args: { items: [greeting, billQuestion, { id: 'e1', type: 'agent-error' }] },
};

/** Escalation always opens a case: Lumen has no live agents. */
export const CaseHandoffState: Story = {
  name: 'Case Handoff',
  decorators: [inColumn],
  args: {
    items: [
      greeting,
      { id: 'c1', type: 'message', author: 'customer', text: 'I was charged twice this month.', timestamp: '10:42', status: 'sent' },
      { id: 'a2', type: 'message', author: 'agent', text: DOUBLE_CHARGE_ANSWER, timestamp: '10:43' },
      { ...CASE, timestamp: '10:43' } as ChatItem,
    ],
  },
};

/**
 * The agent shows the last bill with one action: pay in the online account
 * (a link, opens in a new tab). Card details are never asked for in the chat.
 * Announced once: amount and due date.
 */
export const BillSummaryState: Story = {
  name: 'Bill Summary',
  decorators: [inColumn],
  args: {
    items: [
      greeting,
      { id: 'c1', type: 'message', author: 'customer', text: 'I want to pay my bill', timestamp: '10:42', status: 'sent' },
      { id: 'b1', type: 'bill-summary', amount: '€84.20', period: '1 Nov to 30 Nov', dueDate: '15 January', payHref: '#pay-online', timestamp: '10:42' },
      { id: 'a2', type: 'message', author: 'agent', text: 'Is there anything else I can help with?', timestamp: '10:42' },
    ],
  },
};

export const FailedMessage: Story = {
  decorators: [inColumn],
  args: { items: [greeting, { ...billQuestion, status: 'failed' }] },
};

/* ------------------------------------------------------------------ */
/* Simulator shared by the interactive stories                         */
/* ------------------------------------------------------------------ */

function useChatSimulator() {
  const [items, setItems] = useState<ChatItem[]>([greeting]);
  const [heard, setHeard] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  const counter = useRef(0);

  const newId = () => `sim-${counter.current++}`;
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const add = (...more: ChatItem[]) => setItems((list) => [...list, ...more]);
  const update = (id: string, patch: Partial<ChatItem>) =>
    setItems((list) => list.map((item) => (item.id === id ? ({ ...item, ...patch } as ChatItem) : item)));
  const remove = (id: string) => setItems((list) => list.filter((item) => item.id !== id));

  function customer(text: string, status: 'sending' | 'sent' = 'sent') {
    const id = newId();
    add({ id, type: 'message', author: 'customer', text, status });
    return id;
  }

  /** Typing for 1.5s, then the reply streams in one word every 120ms. */
  function reply(text: string, onDone?: () => void) {
    const typingId = newId();
    const replyId = newId();
    const words = text.split(' ');
    add({ id: typingId, type: 'typing' });
    later(1500, () => {
      setItems((list) => [
        ...list.filter((item) => item.id !== typingId),
        { id: replyId, type: 'message', author: 'agent', text: words[0], streaming: words.length > 1 },
      ]);
      words.slice(1).forEach((_, i) => {
        later(120 * (i + 1), () => {
          const done = i === words.length - 2;
          update(replyId, { text: words.slice(0, i + 2).join(' '), streaming: !done } as Partial<ChatItem>);
          if (done) onDone?.();
        });
      });
      if (words.length === 1) onDone?.();
    });
  }

  function reset() {
    clearTimers();
    setItems([greeting]);
    setHeard([]);
  }

  /** The list, wired up with Stop / Retry / Try again behaviour, plus the announcement log. */
  const view = (
    <>
      <div style={column}>
        <MessageList
          items={items}
          contactHref="#contact"
          onAnnounce={(text) => setHeard((log) => [...log, text])}
          onStop={(id) => {
            clearTimers();
            update(id, { streaming: false, stopped: true } as Partial<ChatItem>);
          }}
          onRetry={(id) => {
            update(id, { status: 'sending' } as Partial<ChatItem>);
            later(800, () => {
              update(id, { status: 'sent' } as Partial<ChatItem>);
              reply('Yes, you can. I’ve sent a direct debit form to your email.');
            });
          }}
          onTryAgain={(id) => {
            remove(id);
            reply(DOUBLE_CHARGE_ANSWER, () => later(800, () => add({ ...CASE, id: newId() } as ChatItem)));
          }}
        />
      </div>
      <AnnouncementLog heard={heard} />
    </>
  );

  return { add, update, remove, customer, reply, later, newId, reset, view };
}

function AnnouncementLog({ heard }: { heard: string[] }) {
  return (
    <section
      aria-label="Screen reader announcements"
      style={{ maxWidth: 480, border: 'var(--lumen-border-width-thin) solid var(--lumen-color-border)', borderRadius: 'var(--lumen-radius-lg)', padding: 'var(--lumen-space-4)' }}
    >
      <h2 style={{ margin: 0, fontSize: 'var(--lumen-font-size-md)' }}>Screen reader hears</h2>
      <p style={{ margin: 'var(--lumen-space-1) 0 var(--lumen-space-3)', fontSize: 'var(--lumen-font-size-sm)', color: 'var(--lumen-color-muted)' }}>
        Everything sent to the live region, in order. Streamed words never appear here.
      </p>
      {heard.length === 0 ? (
        <p style={{ margin: 0, fontSize: 'var(--lumen-font-size-sm)', color: 'var(--lumen-color-muted)' }}>Nothing yet.</p>
      ) : (
        <ol style={{ margin: 0, paddingInlineStart: 'var(--lumen-space-6)', display: 'grid', gap: 'var(--lumen-space-1)', fontSize: 'var(--lumen-font-size-sm)' }}>
          {heard.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ol>
      )}
    </section>
  );
}

const page: CSSProperties = { display: 'grid', gap: 'var(--lumen-space-4)', fontFamily: 'var(--lumen-font-family)', color: 'var(--lumen-color-text)' };

/* ------------------------------------------------------------------ */
/* Full conversation: plays the whole journey on its own               */
/* ------------------------------------------------------------------ */

function FullConversationDemo() {
  const sim = useChatSimulator();

  function play() {
    sim.reset();
    sim.later(800, () => {
      sim.customer('I need help with my account.');
      sim.reply(CLARIFYING, () =>
        sim.later(1800, () => {
          sim.customer('Help with a bill. I was charged twice in November.');
          sim.reply(DOUBLE_CHARGE_ANSWER, () => sim.later(1000, () => sim.add({ ...CASE, id: sim.newId() } as ChatItem)));
        }),
      );
    });
  }

  useEffect(() => {
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={page}>
      <div>
        <button type="button" className="lumen-action lumen-action--neutral" onClick={play}>
          Replay
        </button>
      </div>
      {sim.view}
    </div>
  );
}

/**
 * Customer question → thinking → clarifying question → customer answer →
 * streaming answer → handoff to a case. Plays automatically; press Replay to watch again.
 */
export const FullConversation: Story = {
  name: 'Full conversation',
  parameters: { controls: { disable: true } },
  render: () => <FullConversationDemo />,
};

/* ------------------------------------------------------------------ */
/* Live demo: trigger each state yourself                              */
/* ------------------------------------------------------------------ */

function LiveDemo() {
  const sim = useChatSimulator();

  const scenarios: { label: string; run: () => void }[] = [
    { label: 'Ask about my bill', run: () => { sim.customer('My bill looks higher than usual.'); sim.reply(BILL_ANSWER); } },
    { label: 'Ask something vague', run: () => { sim.customer('I need help with my account.'); sim.reply(CLARIFYING); } },
    {
      label: 'My message fails',
      run: () => {
        const id = sim.customer('Can I pay by direct debit?', 'sending');
        sim.later(1000, () => sim.update(id, { status: 'failed' } as Partial<ChatItem>));
      },
    },
    {
      label: 'Assistant can’t answer',
      run: () => {
        sim.customer('Why was I charged twice?');
        const typingId = sim.newId();
        sim.add({ id: typingId, type: 'typing' });
        sim.later(1500, () => {
          sim.remove(typingId);
          sim.add({ id: sim.newId(), type: 'agent-error' });
        });
      },
    },
    {
      label: 'Open a case',
      run: () => {
        sim.customer('I was charged twice this month.');
        sim.reply(DOUBLE_CHARGE_ANSWER, () => sim.later(800, () => sim.add({ ...CASE, id: sim.newId() } as ChatItem)));
      },
    },
  ];

  return (
    <div style={page}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--lumen-space-2)' }}>
        {scenarios.map((s) => (
          <button key={s.label} type="button" className="lumen-action lumen-action--neutral" onClick={s.run}>
            {s.label}
          </button>
        ))}
        <button type="button" className="lumen-action lumen-action--neutral" onClick={sim.reset}>
          Reset
        </button>
      </div>
      {sim.view}
    </div>
  );
}

export const Demo: Story = {
  name: 'Live demo',
  parameters: { controls: { disable: true } },
  render: () => <LiveDemo />,
};
