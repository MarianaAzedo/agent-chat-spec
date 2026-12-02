import type { Decorator, Preview } from '@storybook/react'
import { create } from '@storybook/theming'
import '../src/tokens.css'
import './canvas.css'
import './docs.css'

/**
 * Docs pages theme (Introduction, Decisions). Docs pages stay light.
 * Links are ink and underlined (see docs.css). Values mirror tokens.css,
 * since the theme can't read CSS variables.
 */
const docsTheme = create({
  base: 'light',
  colorSecondary: '#121826', // links: ink, 17.73:1 on white
  textColor: '#121826', // --lumen-color-text (light)
  appContentBg: '#ffffff', // --lumen-color-surface (light)
  fontBase: '"Atkinson Hyperlegible", system-ui, -apple-system, "Segoe UI", sans-serif',
  fontCode: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
})

type ThemeChoice = 'system' | 'light' | 'dark'

/**
 * Applies the toolbar's theme choice to <html>. "system" removes the
 * attribute so tokens.css follows prefers-color-scheme.
 */
const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme ?? 'system') as ThemeChoice
  const root = document.documentElement
  if (theme === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', theme)
  return Story()
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'System (follows your OS)', icon: 'mirror' },
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'system',
  },
  decorators: [withTheme],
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
