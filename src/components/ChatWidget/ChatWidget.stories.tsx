import type { Meta, StoryObj } from '@storybook/react';
import { expect, fireEvent, userEvent, within } from '@storybook/test';
import { ChatWidget } from './ChatWidget';
import { ASSISTANTS } from '../assistant/assistants';
import { useScriptedAgent } from '../../demo/useScriptedAgent';
import { SALES_SCRIPT, SUPPORT_SCRIPT } from '../../demo/scripts';

/** A stand-in web page with the chat widget on it, wired to the demo agents. */
function SamplePage() {
  const sales = useScriptedAgent({ greeting: ASSISTANTS.sales.greeting, script: SALES_SCRIPT });
  const support = useScriptedAgent({ greeting: ASSISTANTS.support.greeting, script: SUPPORT_SCRIPT });

  return (
    <div style={{ minHeight: '100dvh', padding: 'var(--lumen-space-8) var(--lumen-space-4)', fontFamily: 'var(--lumen-font-family)', color: 'var(--lumen-color-text)', background: 'var(--lumen-color-surface)' }}>
      <main style={{ maxWidth: 640, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'var(--lumen-font-size-2xl)', lineHeight: 'var(--lumen-line-height-tight)', margin: 0 }}>Lumen Energy</h1>
        <p style={{ color: 'var(--lumen-color-muted)', lineHeight: 'var(--lumen-line-height-normal)' }}>
          Sample page. Use the “Ask me anything” button in the bottom right.
        </p>
      </main>
      <ChatWidget
        contactHref="#contact"
        conversations={{
          sales: { items: sales.items, onSend: sales.send, onStop: sales.stop },
          support: { items: support.items, onSend: support.send, onStop: support.stop },
        }}
        onStart={(id) => (id === 'sales' ? sales : support).reset()}
      />
    </div>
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
