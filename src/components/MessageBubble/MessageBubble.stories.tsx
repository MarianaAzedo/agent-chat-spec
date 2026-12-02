import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import type { ComponentType } from 'react';
import { MessageBubble, type MessageStatus } from './MessageBubble';
import '../MessageList/MessageList.css'; // list styles for the story wrapper

/*
 * The component's props are a union (status only exists for customers).
 * For Storybook controls we use one flat args type and map it in `render`.
 */
type Args = {
  author: 'customer' | 'agent';
  children: string;
  timestamp?: string;
  status?: MessageStatus;
  onRetry: () => void;
  streaming?: boolean;
  stopped?: boolean;
  onStop: () => void;
};

function Bubble({ author, children, timestamp, status, onRetry, streaming, stopped, onStop }: Args) {
  return author === 'customer' ? (
    <MessageBubble author="customer" timestamp={timestamp || undefined} status={status} onRetry={onRetry}>
      {children}
    </MessageBubble>
  ) : (
    <MessageBubble author="agent" timestamp={timestamp || undefined} streaming={streaming} stopped={stopped} onStop={onStop}>
      {children}
    </MessageBubble>
  );
}

const meta: Meta<Args> = {
  title: 'Chat/MessageBubble',
  component: MessageBubble as unknown as ComponentType<Args>,
  render: (args) => <Bubble {...args} />,
  decorators: [
    // A 480px "chat column" so the 75% max width is visible. Bubbles are <li>s, so wrap in a <ul>.
    (Story) => (
      <div style={{ maxWidth: 480, border: 'var(--lumen-border-width-thin) solid var(--lumen-color-border)', borderRadius: 'var(--lumen-radius-lg)', overflow: 'hidden' }}>
        <ul className="lumen-message-list" aria-label="Conversation">
          <Story />
        </ul>
      </div>
    ),
  ],
  args: {
    author: 'customer',
    children: 'Hi, my bill this month looks higher than usual.',
    timestamp: '',
    status: undefined,
    onRetry: fn(),
    streaming: false,
    stopped: false,
    onStop: fn(),
  },
  argTypes: {
    author: { control: 'inline-radio', options: ['customer', 'agent'] },
    children: { control: 'text', description: 'The message text' },
    timestamp: { control: 'text', description: 'Shown under the bubble, e.g. "10:42"' },
    status: {
      control: 'select',
      options: ['(none)', 'sending', 'sent', 'failed'],
      mapping: { '(none)': undefined },
      description: 'Customer messages only',
      if: { arg: 'author', eq: 'customer' },
    },
    onRetry: { description: 'Called when Retry is pressed', if: { arg: 'author', eq: 'customer' } },
    streaming: { control: 'boolean', description: 'Agent only: reply still arriving, shows Stop', if: { arg: 'author', eq: 'agent' } },
    stopped: { control: 'boolean', description: 'Agent only: the person stopped the reply', if: { arg: 'author', eq: 'agent' } },
    onStop: { description: 'Called when Stop is pressed', if: { arg: 'author', eq: 'agent' } },
  },
};
export default meta;

type Story = StoryObj<Args>;

export const Customer: Story = {};

export const Agent: Story = {
  args: {
    author: 'agent',
    children: 'Thanks for reaching out! Let me take a look at your latest statement.',
  },
};

export const LongMessage: Story = {
  args: {
    children:
      'My account number is LUMEN-ACCT-0000123456789012345678901234567890 and the link in the email was https://lumen.example/billing/statements/2026/11/really-long-path-that-keeps-going-without-spaces — the page would not load.',
  },
};

export const WithTimestamp: Story = {
  args: { timestamp: '10:42' },
};

export const Sending: Story = {
  args: { status: 'sending', timestamp: '10:43' },
};

export const Failed: Story = {
  args: { status: 'failed', timestamp: '10:43' },
};

export const Streaming: Story = {
  args: {
    author: 'agent',
    children: 'I can see your usage went up 18% in November, mostly',
    streaming: true,
  },
};

/** Four messages back and forth. The controls apply to the last message. */
export const Conversation: Story = {
  args: {
    children: 'Great, thank you!',
    timestamp: '10:46',
    status: 'sent',
  },
  render: (args) => (
    <>
      <MessageBubble author="agent" timestamp="10:41">
        Hi, I'm the Lumen assistant. How can I help today?
      </MessageBubble>
      <MessageBubble author="customer" timestamp="10:42" status="sent">
        My bill this month looks higher than usual.
      </MessageBubble>
      <MessageBubble author="agent" timestamp="10:44">
        I can see your usage went up 18% in November, mostly in the evenings. Want me to walk you through a cheaper off-peak plan?
      </MessageBubble>
      <Bubble {...args} />
    </>
  ),
};
