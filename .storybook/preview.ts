import type { Preview } from '@storybook/react'
import { create } from '@storybook/theming'
import '../src/tokens.css'
import './docs.css'

/**
 * Docs pages theme. Storybook's default link blue (#029cfd) is 2.92:1 on white,
 * which fails WCAG AA; Lumen navy is 16.52:1. (Values mirror tokens.css, since
 * the theme can't read CSS variables.)
 */
const docsTheme = create({
  base: 'light',
  colorSecondary: '#0b1f3a', // links: --lumen-color-brand-navy
  textColor: '#14243a', // --lumen-color-text
  appContentBg: '#ffffff', // --lumen-color-surface
  fontBase: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
})

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    docs: {
      theme: docsTheme,
    },
    options: {
      // Docs first, then foundations, then components from small to large
      storySort: {
        order: ['Introduction', 'Decisions', 'Foundations', 'Chat', ['MessageBubble', 'MessageList', 'ChatWindow', 'Flow']],
      },
    },
  },
};

export default preview;
