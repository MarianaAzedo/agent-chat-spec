import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ChatWindow } from './ChatWindow';
import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';
import { useScriptedAgent } from '../../demo/useScriptedAgent';
import { SALES_HISTORY, SALES_SCRIPT, SUPPORT_HISTORY, SUPPORT_SCRIPT } from '../../demo/scripts';

type Args = { assistant: ChoosableAssistantId; onClose: () => void };

/** Wires the window to the demo agent, so you can type and get replies. */
function Demo({ assistant, onClose }: Args) {
  const sales = assistant === 'sales';
  const agent = useScriptedAgent({
    greeting: ASSISTANTS[assistant].greeting,
    script: sales ? SALES_SCRIPT : SUPPORT_SCRIPT,
    history: sales ? SALES_HISTORY : SUPPORT_HISTORY,
  });
  return (
    <ChatWindow
      key={assistant}
      assistant={assistant}
      items={agent.items}
      onSend={agent.send}
      onStop={agent.stop}
      onClose={onClose}
      contactHref="#contact"
    />
  );
}

const meta: Meta<Args> = {
  title: 'Chat/ChatWindow',
  component: ChatWindow as never,
  parameters: { layout: 'fullscreen' },
  render: (args) => <Demo key={args.assistant} {...args} />,
  decorators: [
    (Story) => (
      <div style={{ minHeight: '100dvh', background: 'var(--lumen-color-surface)' }}>
        <Story />
      </div>
    ),
  ],
  args: { onClose: fn() },
  argTypes: {
    assistant: { control: 'inline-radio', options: ['sales', 'support'], description: 'Which assistant: name, colour and icon' },
    onClose: { description: 'Close button or Escape' },
  },
};
export default meta;

type Story = StoryObj<Args>;

/** Lumen Plans: amber header, bolt icon. Type a message to continue the conversation. */
export const Sales: Story = { args: { assistant: 'sales' } };

/** Lumen Support: navy header, headset icon. */
export const Support: Story = { args: { assistant: 'support' } };
