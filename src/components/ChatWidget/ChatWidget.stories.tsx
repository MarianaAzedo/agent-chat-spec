import type { Meta, StoryObj } from '@storybook/react';
import { expect, fireEvent, userEvent, within } from '@storybook/test';
import { ChatWidget } from './ChatWidget';
import { ASSISTANTS } from '../assistant/assistants';
import { useScriptedAgent } from '../../demo/useScriptedAgent';
import { createSalesAgent, createSupportAgent } from '../../demo/scripts';
import { SampleSite } from '../../demo/SampleSite';

/** The fictional Lumen website with the chat widget on it, wired to the demo agents. */
function SamplePage() {
  const sales = useScriptedAgent({ greeting: ASSISTANTS.sales.greeting, createBrain: createSalesAgent });
  const support = useScriptedAgent({ greeting: ASSISTANTS.support.greeting, createBrain: createSupportAgent });

  return (
    <SampleSite>
      <ChatWidget
        contactHref="#contact"
        conversations={{
          sales: { items: sales.items, onSend: sales.send, onStop: sales.stop },
          support: { items: support.items, onSend: support.send, onStop: support.stop },
        }}
        onStart={(id) => (id === 'sales' ? sales : support).reset()}
      />
    </SampleSite>
  );
}

/**
 * Fills the text field, then presses a real Enter key (which is what sends).
 * Storybook's simulated per-letter typing doesn't stay in sync with React's
 * controlled text field here, so the text is set with a standard input event.
 */
async function sendMessage(input: HTMLElement, text: string) {
  await userEvent.click(input);
  fireEvent.input(input, { target: { value: text } });
  await userEvent.keyboard('{Enter}');
}

const meta: Meta = {
  title: 'Chat/Flow',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  render: () => <SamplePage />,
};
export default meta;

type Story = StoryObj;

/**
 * Plays automatically (see the Interactions tab for each step):
 * launcher → entry menu → "Explore plans & switch" → Lumen Plans window →
 * question → clarifying question → answer → streamed reply → case.
 */
export const EndToEnd: Story = {
  name: 'End to end',
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step('Open the launcher', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Ask me anything' }));
    });

    await step('Choose "Explore plans & switch"', async () => {
      await userEvent.click(await canvas.findByRole('button', { name: /^Explore plans & switch/ }));
    });

    const input = await canvas.findByRole('textbox', { name: 'Message' });

    await step('Lumen Plans window opens with focus in the text field', async () => {
      await expect(canvas.getByRole('heading', { name: 'Lumen Plans' })).toBeVisible();
      await expect(input).toHaveFocus();
    });

    await step('Customer asks a question', async () => {
      await sendMessage(input, 'I want to switch to Lumen');
      await expect(canvas.getByText('I want to switch to Lumen')).toBeVisible();
      await expect(input).toHaveValue('');
    });

    await step('Assistant thinks, then asks a clarifying question', async () => {
      await canvas.findAllByText(/in your own words\.$/, {}, { timeout: 15000 });
    });

    await step('Customer answers by typing', async () => {
      await sendMessage(input, 'Switching my home from another supplier');
    });

    await step('Streamed answer, then a case is opened', async () => {
      await canvas.findAllByText('00482913', {}, { timeout: 20000 });
      await expect(canvas.getAllByText(/We’ll reply within 3 working days\./).length).toBeGreaterThan(0);
    });
  },
};

/** Same page, no autoplay: try the whole flow yourself with mouse or keyboard. */
export const TryItYourself: Story = {
  name: 'Try it yourself',
};
