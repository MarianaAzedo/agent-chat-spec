# Lumen Energy assistant chat — spec as code

A spec-as-code for an AI assistant chat: instead of static mockups and a written spec, every state, wording rule and accessibility requirement is a working React component you can open, click and read the source of. It's built on a fictional brand, Lumen Energy, and rebuilds patterns I designed for the Salesforce Agentforce sales and service agents at Bord Gáis Energy. I designed and built it with AI coding tools, as a test of that workflow. The constraints are real; the brand, data and copy are not.

**Live Storybook:** https://marianaazedo.github.io/agent-chat-spec/

Start with **Introduction** and **Decisions** in the sidebar, then try **Chat / Flow / Try it yourself**. The toolbar's **Theme** menu switches between light and dark.

## Run it locally

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
npm install
npm run storybook
```

Storybook opens at http://localhost:6006.

To build the static site (the same build that's published):

```bash
npm run build-storybook
```

The output goes to `storybook-static/`.

## Stack

- React 19 and TypeScript, built with Vite
- Storybook 8 with the Docs, Interactions and Accessibility (axe) add-ons
- Plain CSS with design tokens (`src/tokens.css`), light and dark themes, WCAG 2.2 AA contrast
- lucide-react icons; Familjen Grotesk, Atkinson Hyperlegible and IBM Plex Mono from Google Fonts
- GitHub Actions deploys Storybook to GitHub Pages on every push to `main`

## Where things are

| Path | What it is |
| --- | --- |
| `src/tokens.css` | Design tokens: the only source of colours, type, spacing and radius |
| `src/components/` | The chat components, each with its CSS and stories |
| `src/docs/` | The Introduction and Decisions pages |
| `src/demo/` | Demo only: a scripted fake agent and a fictional website for the stories |
| `.github/workflows/storybook.yml` | Build and deploy to GitHub Pages |
