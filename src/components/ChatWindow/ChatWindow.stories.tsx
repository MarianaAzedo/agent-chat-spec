import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { ChatWindow } from './ChatWindow';
import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';
import { useScriptedAgent } from '../../demo/useScriptedAgent';
import { SALES_HISTORY, SUPPORT_HISTORY, createSalesAgent, createSupportAgent } from '../../demo/scripts';
import { SampleSite } from '../../demo/SampleSite';

type Args = { assistant: ChoosableAssistantId; onClose: () => void };

/** Wires the window to the demo agent, so you can type and get replies. */
function Demo({ assistant, onClose }: Args) {
  const sales = assistant === 'sales';
  const agent = useScriptedAgent({
    assistant,
    greeting: ASSISTANTS[assistant].greeting,
    createBrain: sales ? createSalesAgent : createSupportAgent,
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
    // The fictional Lumen website behind the window, for context (demo only)
    (Story) => (
      <SampleSite>
        <Story />
      </SampleSite>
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

/** Lumen Plans: accent header (light) or accent icon and top line (dark), lightning icon. Type a message to continue the conversation. */
export const Sales: Story = { args: { assistant: 'sales' } };

/** Lumen Support: ink header (light) or light ink icon and top line (dark), headphones icon. */
export const Support: Story = { args: { assistant: 'support' } };
