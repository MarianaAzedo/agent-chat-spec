/*
 * The chat assistants. Each has its own name, colour (see tokens.css,
 * --lumen-color-assistant-*) and icon, so customers can tell them apart.
 * The entry menu option and the assistant that answers share the same icon.
 */

export type AssistantId = 'default' | 'sales' | 'support';
export type ChoosableAssistantId = Exclude<AssistantId, 'default'>;

export type Assistant = {
  id: AssistantId;
  name: string;
  tagline: string;
  greeting: string;
};

export type ChoosableAssistant = Assistant & {
  id: ChoosableAssistantId;
  /** Entry menu option title */
  menuTitle: string;
  /** Entry menu option one-line description */
  menuDescription: string;
};

export const DEFAULT_ASSISTANT: Assistant = {
  id: 'default',
  name: 'Lumen assistant',
  tagline: '',
  greeting: "Hi, I'm the Lumen assistant. How can I help today?",
};

export const ASSISTANTS: Record<ChoosableAssistantId, ChoosableAssistant> = {
  sales: {
    id: 'sales',
    name: 'Lumen Plans',
    tagline: 'Plans and switching',
    greeting: "Hi, I'm Lumen Plans. I can help you compare plans, switch to Lumen, or check your contract.",
    menuTitle: 'Explore plans & switch',
    menuDescription: 'New or existing customer? Compare plans, renew or check your contract',
  },
  support: {
    id: 'support',
    name: 'Lumen Support',
    tagline: 'Help with your account',
    greeting: "Hi, I'm Lumen Support. I can help with bills, payments, meter reads and more.",
    menuTitle: 'Help with my account',
    menuDescription: 'Bills, payments, meter reads and more',
  },
};
