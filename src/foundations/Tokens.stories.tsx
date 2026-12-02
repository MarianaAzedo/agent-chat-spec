import type { Meta, StoryObj } from '@storybook/react';
import { useLayoutEffect, useState } from 'react';
import { contrastRatio } from './contrast';

/* ------------------------------------------------------------------ */
/* Token definitions: which CSS variable, and what it is checked against */
/* ------------------------------------------------------------------ */

type ColorToken = {
  name: string;
  variable: string;
  /** The color this one is paired with for the contrast check */
  pairedWith: string;
  /** Which side of the pair this token is on, for the preview */
  role: 'background' | 'foreground';
  /** 4.5 for normal text, 3 for UI outlines (WCAG 1.4.11) */
  minimum: 4.5 | 3;
  usage: string;
};

const colors: ColorToken[] = [
  { name: 'Brand navy', variable: '--lumen-color-brand-navy', pairedWith: '--lumen-color-on-brand-navy', role: 'background', minimum: 4.5, usage: 'Primary brand fill, white text on top' },
  { name: 'Accent', variable: '--lumen-color-accent', pairedWith: '--lumen-color-on-accent', role: 'background', minimum: 4.5, usage: 'Highlight fill, navy text on top. Never as text on white' },
  { name: 'Surface', variable: '--lumen-color-surface', pairedWith: '--lumen-color-text', role: 'background', minimum: 4.5, usage: 'Page and card background' },
  { name: 'Text', variable: '--lumen-color-text', pairedWith: '--lumen-color-surface', role: 'foreground', minimum: 4.5, usage: 'Default body text on surface' },
  { name: 'Muted', variable: '--lumen-color-muted', pairedWith: '--lumen-color-surface', role: 'foreground', minimum: 4.5, usage: 'Secondary text on surface' },
  { name: 'Border', variable: '--lumen-color-border', pairedWith: '--lumen-color-surface', role: 'foreground', minimum: 3, usage: 'Input and card outlines (non-text, 3:1)' },
  { name: 'Success', variable: '--lumen-color-success', pairedWith: '--lumen-color-surface', role: 'foreground', minimum: 4.5, usage: 'Success text on surface, or fill with white text' },
  { name: 'Error', variable: '--lumen-color-error', pairedWith: '--lumen-color-surface', role: 'foreground', minimum: 4.5, usage: 'Error text on surface, or fill with white text' },
  { name: 'Assistant: Lumen Plans', variable: '--lumen-color-assistant-sales', pairedWith: '--lumen-color-on-assistant-sales', role: 'background', minimum: 4.5, usage: 'Sales assistant header and avatar (alias of Accent)' },
  { name: 'Assistant: Lumen Support', variable: '--lumen-color-assistant-support', pairedWith: '--lumen-color-on-assistant-support', role: 'background', minimum: 4.5, usage: 'Support assistant header and avatar (alias of Brand navy)' },
];

const typeScale = [
  { name: '3xl', variable: '--lumen-font-size-3xl', px: 40, weight: 700, lineHeight: 'tight' },
  { name: '2xl', variable: '--lumen-font-size-2xl', px: 32, weight: 700, lineHeight: 'tight' },
  { name: 'xl', variable: '--lumen-font-size-xl', px: 24, weight: 700, lineHeight: 'tight' },
  { name: 'lg', variable: '--lumen-font-size-lg', px: 20, weight: 500, lineHeight: 'normal' },
  { name: 'md', variable: '--lumen-font-size-md', px: 16, weight: 400, lineHeight: 'normal' },
  { name: 'sm', variable: '--lumen-font-size-sm', px: 14, weight: 400, lineHeight: 'normal' },
  { name: 'xs', variable: '--lumen-font-size-xs', px: 12, weight: 400, lineHeight: 'normal' },
] as const;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Reads the current values of CSS variables from :root after mount. */
function useCssVars(names: string[]): Record<string, string> {
  const [values, setValues] = useState<Record<string, string>>({});
  useLayoutEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    setValues(Object.fromEntries(names.map((n) => [n, styles.getPropertyValue(n).trim()])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return values;
}

const labelFor = (variable: string) => colors.find((c) => c.variable === variable)?.name ?? variable.replace('--lumen-color-', '');

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

function Swatch({ token, vars }: { token: ColorToken; vars: Record<string, string> }) {
  const self = vars[token.variable] ?? '';
  const pair = vars[token.pairedWith] ?? '';
  const ratio = self && pair ? contrastRatio(self, pair) : null;
  const passes = ratio !== null && ratio >= token.minimum;

  const bg = token.role === 'background' ? self : pair;
  const fg = token.role === 'background' ? pair : self;
  const isBorder = token.minimum === 3;

  return (
    <figure style={{ margin: 0, border: '1px solid var(--lumen-color-border)', borderRadius: 'var(--lumen-radius-lg)', overflow: 'hidden', background: 'var(--lumen-color-surface)' }}>
      <div
        style={{
          height: 112,
          background: bg,
          color: fg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 'var(--lumen-font-size-2xl)',
          fontWeight: 700,
        }}
      >
        {isBorder ? (
          <div style={{ width: 120, height: 48, border: `2px solid ${fg}`, borderRadius: 'var(--lumen-radius-md)' }} aria-hidden />
        ) : (
          'Aa'
        )}
      </div>
      <figcaption style={{ padding: 'var(--lumen-space-4)', display: 'grid', gap: 'var(--lumen-space-1)' }}>
        <strong style={{ fontSize: 'var(--lumen-font-size-md)' }}>{token.name}</strong>
        <code style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>{token.variable}</code>
        <span style={{ fontSize: 'var(--lumen-font-size-sm)' }}>{self.toUpperCase() || '—'}</span>
        <span style={{ fontSize: 'var(--lumen-font-size-sm)', color: 'var(--lumen-color-muted)' }}>{token.usage}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--lumen-space-2)', marginTop: 'var(--lumen-space-2)' }}>
          <span style={{ fontSize: 'var(--lumen-font-size-lg)', fontWeight: 700 }}>{ratio ? `${ratio.toFixed(2)}:1` : '—'}</span>
          <span
            style={{
              fontSize: 'var(--lumen-font-size-xs)',
              fontWeight: 700,
              padding: '2px var(--lumen-space-2)',
              borderRadius: 'var(--lumen-radius-pill)',
              background: passes ? 'var(--lumen-color-success)' : 'var(--lumen-color-error)',
              color: 'var(--lumen-color-on-status)',
            }}
          >
            {passes ? 'AA pass' : 'AA fail'} · min {token.minimum}:1
          </span>
        </div>
        <span style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>
          vs {labelFor(token.pairedWith)} ({(pair || '—').toUpperCase()})
        </span>
      </figcaption>
    </figure>
  );
}

function TokensPage() {
  const vars = useCssVars([...new Set(colors.flatMap((c) => [c.variable, c.pairedWith]))]);

  const h2 = { fontSize: 'var(--lumen-font-size-xl)', lineHeight: 'var(--lumen-line-height-tight)', margin: 'var(--lumen-space-10) 0 var(--lumen-space-4)' };

  return (
    <div
      style={{
        fontFamily: 'var(--lumen-font-family)',
        color: 'var(--lumen-color-text)',
        background: 'var(--lumen-color-surface)',
        lineHeight: 'var(--lumen-line-height-normal)',
        padding: 'var(--lumen-space-8)',
        maxWidth: 1100,
      }}
    >
      <h1 style={{ fontSize: 'var(--lumen-font-size-3xl)', lineHeight: 'var(--lumen-line-height-tight)', margin: 0 }}>Lumen Energy tokens</h1>
      <p style={{ color: 'var(--lumen-color-muted)', marginTop: 'var(--lumen-space-2)' }}>
        Values are read live from <code>src/tokens.css</code>. Contrast follows WCAG 2.2: 4.5:1 for text, 3:1 for UI outlines.
      </p>

      <h2 style={h2}>Color</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 'var(--lumen-space-4)' }}>
        {colors.map((c) => (
          <Swatch key={c.variable} token={c} vars={vars} />
        ))}
      </div>

      <h2 style={h2}>Type scale</h2>
      <div style={{ display: 'grid' }}>
        {typeScale.map((t) => (
          <div
            key={t.name}
            style={{
              display: 'grid',
              gridTemplateColumns: '180px 1fr',
              alignItems: 'baseline',
              gap: 'var(--lumen-space-4)',
              padding: 'var(--lumen-space-4) 0',
              borderTop: '1px solid var(--lumen-color-border)',
            }}
          >
            <div style={{ display: 'grid', gap: 2 }}>
              <strong style={{ fontSize: 'var(--lumen-font-size-sm)' }}>{t.name}</strong>
              <code style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>{t.variable}</code>
              <span style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>
                {t.px}px / {t.px / 16}rem · weight {t.weight} · line-height {t.lineHeight}
              </span>
            </div>
            <span
              style={{
                fontSize: `var(${t.variable})`,
                fontWeight: t.weight,
                lineHeight: `var(--lumen-line-height-${t.lineHeight})`,
              }}
            >
              Clean power, clearly priced
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Storybook                                                           */
/* ------------------------------------------------------------------ */

const meta: Meta<typeof TokensPage> = {
  title: 'Foundations/Tokens',
  component: TokensPage,
  parameters: { layout: 'fullscreen' },
};
export default meta;

export const Tokens: StoryObj<typeof TokensPage> = {};
