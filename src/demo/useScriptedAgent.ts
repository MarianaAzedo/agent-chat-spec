/*
 * DEMO ONLY. A fake assistant for Storybook: it answers each customer message
 * with the next step of a script (typing → word-by-word streaming), and can
 * finish with a case handoff. The real agent platform replaces this.
 */
import { useEffect, useRef, useState } from 'react';
import type { ChatItem } from '../components/MessageList/announcements';

export type ScriptStep = {
  reply: string;
  /** Open a case after this reply */
  openCase?: { caseNumber: string; email?: string };
};

const FALLBACK: ScriptStep = { reply: 'Thanks. Is there anything else I can help with?' };

export function useScriptedAgent({ greeting, script, history = [] }: { greeting: string; script: ScriptStep[]; history?: ChatItem[] }) {
  const start = (): ChatItem[] => [{ id: 'greeting', type: 'message', author: 'agent', text: greeting }, ...history];
  const [items, setItems] = useState<ChatItem[]>(start);
  const timers = useRef<number[]>([]);
  const turn = useRef(0);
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

  function reply(step: ScriptStep) {
    const typingId = newId();
    const replyId = newId();
    const words = step.reply.split(' ');
    const finish = () => {
      if (step.openCase) later(800, () => setItems((list) => [...list, { id: newId(), type: 'case-handoff', ...step.openCase! }]));
    };

    setItems((list) => [...list, { id: typingId, type: 'typing' }]);
    later(1500, () => {
      setItems((list) => [
        ...list.filter((item) => item.id !== typingId),
        { id: replyId, type: 'message', author: 'agent', text: words[0], streaming: words.length > 1 },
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
      reply(script[turn.current++] ?? FALLBACK);
    },
    stop(id: string) {
      clearTimers();
      update(id, { streaming: false, stopped: true } as Partial<ChatItem>);
    },
    reset() {
      clearTimers();
      turn.current = 0;
      setItems(start());
    },
  };
}
