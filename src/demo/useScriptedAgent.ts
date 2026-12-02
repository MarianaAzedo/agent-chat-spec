/*
 * DEMO ONLY. A fake assistant for Storybook. Each customer message goes to a
 * small "brain" (see scripts.ts) that picks the replies; this hook plays them
 * out like the real thing: typing → word-by-word streaming → optional links,
 * case handoff or bill summary card. A turn can hold several messages, played one after another.
 * The real agent platform replaces all of this.
 */
import { useEffect, useRef, useState } from 'react';
import type { ChatItem, MessageLink } from '../components/MessageList/announcements';

/** The data for a bill summary card (see BillSummary) */
export type BillCard = { amount: string; period: string; dueDate: string; payHref: string };

export type AgentReply = {
  text: string;
  /** Links shown under the reply once it has finished, e.g. "Pay online" */
  links?: MessageLink[];
  /** Open a case after this reply */
  openCase?: { caseNumber: string; email?: string };
} | {
  /** Show a bill summary card instead of a text message */
  bill: BillCard;
};

/** Takes what the customer typed, returns the replies for this turn. Keeps its own memory. */
export type AgentBrain = (text: string) => AgentReply[];

export function useScriptedAgent({
  greeting,
  createBrain,
  history = [],
}: {
  greeting: string;
  /** Makes a fresh brain (with empty memory) for each new conversation */
  createBrain: () => AgentBrain;
  history?: ChatItem[];
}) {
  const start = (): ChatItem[] => [{ id: 'greeting', type: 'message', author: 'agent', text: greeting }, ...history];
  const [items, setItems] = useState<ChatItem[]>(start);
  const timers = useRef<number[]>([]);
  const brain = useRef<AgentBrain>(createBrain());
  const counter = useRef(0);

  const newId = () => `msg-${counter.current++}`;
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const update = (id: string, patch: Partial<ChatItem>) =>
    setItems((list) => list.map((item) => (item.id === id ? ({ ...item, ...patch } as ChatItem) : item)));

  /** Plays the replies in order. The first one "thinks" longer than the follow-ups. */
  function play(replies: AgentReply[], thinkMs = 1500) {
    const [step, ...rest] = replies;
    if (!step) return;
    const typingId = newId();
    const replyId = newId();
    const next = () => later(400, () => play(rest, 900));

    setItems((list) => [...list, { id: typingId, type: 'typing' }]);

    // A card arrives whole: no streaming
    if ('bill' in step) {
      later(thinkMs, () => {
        setItems((list) => [...list.filter((item) => item.id !== typingId), { id: replyId, type: 'bill-summary', ...step.bill }]);
        next();
      });
      return;
    }

    const words = step.text.split(' ');
    const finish = () => {
      if (step.openCase) {
        later(800, () => {
          setItems((list) => [...list, { id: newId(), type: 'case-handoff', ...step.openCase! }]);
          next();
        });
      } else next();
    };

    later(thinkMs, () => {
      setItems((list) => [
        ...list.filter((item) => item.id !== typingId),
        { id: replyId, type: 'message', author: 'agent', text: words[0], streaming: words.length > 1, links: step.links },
      ]);
      words.slice(1).forEach((_, i) =>
        later(110 * (i + 1), () => {
          const done = i === words.length - 2;
          update(replyId, { text: words.slice(0, i + 2).join(' '), streaming: !done } as Partial<ChatItem>);
          if (done) finish();
        }),
      );
      if (words.length === 1) finish();
    });
  }

  return {
    items,
    send(text: string) {
      setItems((list) => [...list, { id: newId(), type: 'message', author: 'customer', text, status: 'sent' }]);
      play(brain.current(text));
    },
    /** Stops the reply in progress, and any follow-ups queued after it */
    stop(id: string) {
      clearTimers();
      update(id, { streaming: false, stopped: true } as Partial<ChatItem>);
    },
    reset() {
      clearTimers();
      brain.current = createBrain();
      setItems(start());
    },
  };
}
