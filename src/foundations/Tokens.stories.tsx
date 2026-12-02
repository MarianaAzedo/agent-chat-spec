import type { Meta, StoryObj } from '@storybook/react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { contrastRatio } from './contrast';

/* ------------------------------------------------------------------ */
/* Token definitions: each colour and every pair it is used in          */
/* ------------------------------------------------------------------ */

type Check = {
  /** The other colour in the pair */
  against: string;
  /** 4.5 for text, 3 for UI boundaries and focus rings (WCAG 1.4.11) */
  minimum: 4.5 | 3;
};

type ColorToken = {
  name: string;
  variable: string;
  /** Background tokens preview text on top; foreground tokens preview on a background */
  role: 'background' | 'foreground' | 'line';
  usage: string;
  checks: Check[];
};

const T = (n: string) => `--lumen-color-${n}`;

const colors: ColorToken[] = [
  { name: 'Paper', variable: T('paper'), role: 'background', usage: 'Page and conversation background', checks: [{ against: T('text'), minimum: 4.5 }, { against: T('muted'), minimum: 4.5 }] },
  { name: 'Surface', variable: T('surface'), role: 'background', usage: 'Cards, agent bubbles, dialogs, input bar', checks: [{ against: T('text'), minimum: 4.5 }, { against: T('muted'), minimum: 4.5 }] },
  { name: 'Text (ink)', variable: T('text'), role: 'foreground', usage: 'Body text and headings', checks: [{ against: T('paper'), minimum: 4.5 }, { against: T('surface'), minimum: 4.5 }] },
  { name: 'Muted', variable: T('muted'), role: 'foreground', usage: 'Secondary text, timestamps, labels', checks: [{ against: T('paper'), minimum: 4.5 }, { against: T('surface'), minimum: 4.5 }, { against: T('accent-soft'), minimum: 4.5 }] },
  { name: 'Border (line)', variable: T('border'), role: 'line', usage: 'Decorative only: dividers, bubble and card edges. No minimum', checks: [] },
  { name: 'Border strong', variable: T('border-strong'), role: 'line', usage: 'Edges that identify a control: the message field, outlined buttons', checks: [{ against: T('paper'), minimum: 3 }, { against: T('surface'), minimum: 3 }] },
  { name: 'Accent', variable: T('accent'), role: 'background', usage: 'Lumen Plans, links underline, focus ring', checks: [{ against: T('on-accent'), minimum: 4.5 }, { against: T('surface'), minimum: 4.5 }] },
  { name: 'Accent soft', variable: T('accent-soft'), role: 'background', usage: 'Case number block', checks: [{ against: T('on-accent-soft'), minimum: 4.5 }, { against: T('muted'), minimum: 4.5 }] },
  { name: 'Primary', variable: T('primary'), role: 'background', usage: 'Launcher and Send', checks: [{ against: T('on-primary'), minimum: 4.5 }] },
  { name: 'Focus', variable: T('focus'), role: 'foreground', usage: 'Keyboard focus ring (3:1 against what it sits on)', checks: [{ against: T('paper'), minimum: 3 }, { against: T('surface'), minimum: 3 }] },
  { name: 'Customer bubble', variable: T('customer'), role: 'background', usage: 'Messages the customer sends', checks: [{ against: T('on-customer'), minimum: 4.5 }] },
  { name: 'Send (ready)', variable: T('send'), role: 'background', usage: 'Send when there is text to send. Outlined otherwise', checks: [{ against: T('on-send'), minimum: 4.5 }, { against: T('surface'), minimum: 3 }] },
  { name: 'Assistant: Lumen Plans', variable: T('assistant-sales'), role: 'background', usage: 'Avatar, menu tile, dark header top line', checks: [{ against: T('on-assistant-sales'), minimum: 4.5 }] },
  { name: 'Assistant: Lumen Support', variable: T('assistant-support'), role: 'background', usage: 'Avatar, menu tile, dark header top line', checks: [{ against: T('on-assistant-support'), minimum: 4.5 }] },
  { name: 'Header: Lumen Plans', variable: T('header-sales'), role: 'background', usage: 'Window header. Light: accent fill. Dark: surface', checks: [{ against: T('on-header-sales'), minimum: 4.5 }, { against: T('header-icon-sales'), minimum: 3 }] },
  { name: 'Header: Lumen Support', variable: T('header-support'), role: 'background', usage: 'Window header. Light: ink fill. Dark: surface', checks: [{ against: T('on-header-support'), minimum: 4.5 }, { against: T('header-icon-support'), minimum: 3 }] },
  { name: 'Success', variable: T('success'), role: 'foreground', usage: 'Success text, or fill with on-status text', checks: [{ against: T('surface'), minimum: 4.5 }, { against: T('on-status'), minimum: 4.5 }] },
  { name: 'Error', variable: T('error'), role: 'foreground', usage: 'Error text, or fill with on-status text', checks: [{ against: T('paper'), minimum: 4.5 }, { against: T('surface'), minimum: 4.5 }, { against: T('on-status'), minimum: 4.5 }] },
];

const fonts = [
  { name: 'Display', variable: '--lumen-font-family-display', family: 'Familjen Grotesk', usage: 'Headings and assistant names', sample: 'Lumen Plans', weight: 700 },
  { name: 'Body', variable: '--lumen-font-family', family: 'Atkinson Hyperlegible', usage: 'Body text and messages', sample: 'Hi, I can help you compare plans or switch to Lumen.', weight: 400 },
  { name: 'Mono', variable: '--lumen-font-family-mono', family: 'IBM Plex Mono', usage: 'Case numbers and small labels', sample: 'Case number 00482913', weight: 500 },
] as const;

const typeScale = [
  { name: '3xl', variable: '--lumen-font-size-3xl', px: 40, lineHeight: 'tight', display: true },
  { name: '2xl', variable: '--lumen-font-size-2xl', px: 32, lineHeight: 'tight', display: true },
  { name: 'xl', variable: '--lumen-font-size-xl', px: 24, lineHeight: 'tight', display: true },
  { name: 'lg', variable: '--lumen-font-size-lg', px: 20, lineHeight: 'tight', display: true },
  { name: 'md', variable: '--lumen-font-size-md', px: 16, lineHeight: 'normal', display: false },
  { name: 'sm', variable: '--lumen-font-size-sm', px: 14, lineHeight: 'normal', display: false },
  { name: 'xs', variable: '--lumen-font-size-xs', px: 12, lineHeight: 'normal', display: false },
] as const;

const radii = [
  { name: 'lg', variable: '--lumen-radius-lg', usage: 'Bubbles and cards (14px)' },
  { name: 'xl', variable: '--lumen-radius-xl', usage: 'Window and bottom sheet (18px)' },
  { name: 'pill', variable: '--lumen-radius-pill', usage: 'Buttons and the launcher' },
] as const;

type Theme = 'light' | 'dark';
type Vars = Record<string, string>;

const ALL_VARS = [...new Set(colors.flatMap((c) => [c.variable, ...c.checks.map((k) => k.against)]))];

/**
 * Reads the colour tokens for both themes from two hidden probe elements,
 * one with data-theme="light" and one with data-theme="dark". The page around
 * them follows the toolbar theme; the values shown don't.
 */
function useThemeVars(): { probes: React.ReactNode; vars: Record<Theme, Vars> } {
  const light = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const [vars, setVars] = useState<Record<Theme, Vars>>({ light: {}, dark: {} });

  useLayoutEffect(() => {
    const read = (el: HTMLElement | null) => {
      if (!el) return {};
      const s = getComputedStyle(el);
      return Object.fromEntries(ALL_VARS.map((n) => [n, s.getPropertyValue(n).trim()]));
    };
    setVars({ light: read(light.current), dark: read(dark.current) });
  }, []);

  const probes = (
    <>
      <div ref={light} data-theme="light" hidden />
      <div ref={dark} data-theme="dark" hidden />
    </>
  );
  return { probes, vars };
}

const nameOf = (variable: string) => colors.find((c) => c.variable === variable)?.name ?? variable.replace('--lumen-color-', '');

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

const mono: CSSProperties = { fontFamily: 'var(--lumen-font-family-mono)', fontSize: 'var(--lumen-font-size-xs)' };

function ThemeHalf({ token, theme, vars }: { token: ColorToken; theme: Theme; vars: Vars }) {
  const self = vars[token.variable] ?? '';
  const first = token.checks[0] ? vars[token.checks[0].against] ?? '' : '';

  // Preview: text on the colour, the colour as text, or a line drawn in the colour
  const previewBg = token.role === 'background' ? self : first || vars[T('surface')];
  const previewFg = token.role === 'background' ? first : self;

  return (
    <div style={{ display: 'grid', gap: 'var(--lumen-space-2)', minWidth: 0 }}>
      <div
        style={{
          height: 88,
          borderRadius: 'var(--lumen-radius-md)',
          background: previewBg,
          color: previewFg,
          border: `1px solid ${vars[T('border')] ?? 'transparent'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--lumen-font-family-display)',
          fontSize: 'var(--lumen-font-size-2xl)',
          fontWeight: 700,
        }}
      >
        {token.role === 'line' ? (
          <div aria-hidden style={{ width: '60%', height: 40, border: `1px solid ${self}`, borderRadius: 'var(--lumen-radius-lg)' }} />
        ) : (
          'Aa'
        )}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--lumen-space-2)' }}>
        <span style={{ ...mono, fontWeight: 500 }}>{theme === 'light' ? 'Light' : 'Dark'}</span>
        <span style={mono}>{self.toUpperCase() || '—'}</span>
      </div>
      {token.checks.length === 0 ? (
        <span style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>Decorative, not checked</span>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--lumen-space-1)' }}>
          {token.checks.map((c) => {
            const other = vars[c.against] ?? '';
            const ratio = self && other ? contrastRatio(self, other) : null;
            const passes = ratio !== null && ratio >= c.minimum;
            return (
              <li key={c.against} style={{ display: 'flex', alignItems: 'center', gap: 'var(--lumen-space-2)', flexWrap: 'wrap', fontSize: 'var(--lumen-font-size-xs)' }}>
                <span
                  style={{
                    ...mono,
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    padding: '1px var(--lumen-space-2)',
                    borderRadius: 'var(--lumen-radius-pill)',
                    background: passes ? 'var(--lumen-color-success)' : 'var(--lumen-color-error)',
                    color: 'var(--lumen-color-on-status)',
                  }}
                >
                  {ratio ? `${ratio.toFixed(2)}:1` : '—'} {passes ? 'pass' : 'fail'}
                </span>
                <span style={{ color: 'var(--lumen-color-muted)' }}>
                  vs {nameOf(c.against)} · min {c.minimum}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ColorCard({ token, vars }: { token: ColorToken; vars: Record<Theme, Vars> }) {
  return (
    <figure
      style={{
        margin: 0,
        padding: 'var(--lumen-space-5)',
        display: 'grid',
        gap: 'var(--lumen-space-4)',
        background: 'var(--lumen-color-surface)',
        border: '1px solid var(--lumen-color-border)',
        borderRadius: 'var(--lumen-radius-lg)',
      }}
    >
      <figcaption style={{ display: 'grid', gap: 'var(--lumen-space-1)' }}>
        <strong style={{ fontFamily: 'var(--lumen-font-family-display)', fontSize: 'var(--lumen-font-size-md)' }}>{token.name}</strong>
        <code style={{ ...mono, color: 'var(--lumen-color-muted)' }}>{token.variable}</code>
        <span style={{ fontSize: 'var(--lumen-font-size-sm)', color: 'var(--lumen-color-muted)' }}>{token.usage}</span>
      </figcaption>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--lumen-space-4)' }}>
        <ThemeHalf token={token} theme="light" vars={vars.light} />
        <ThemeHalf token={token} theme="dark" vars={vars.dark} />
      </div>
    </figure>
  );
}

const h2: CSSProperties = {
  fontFamily: 'var(--lumen-font-family-display)',
  fontSize: 'var(--lumen-font-size-xl)',
  lineHeight: 'var(--lumen-line-height-tight)',
  letterSpacing: '-0.01em',
  margin: 'var(--lumen-space-12) 0 var(--lumen-space-5)',
};

const row: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 200px) minmax(0, 1fr)',
  alignItems: 'baseline',
  gap: 'var(--lumen-space-4)',
  padding: 'var(--lumen-space-4) 0',
  borderTop: '1px solid var(--lumen-color-border)',
};

function Label({ name, variable, note }: { name: string; variable: string; note: string }) {
  return (
    <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
      <strong style={{ fontSize: 'var(--lumen-font-size-sm)' }}>{name}</strong>
      <code style={{ ...mono, color: 'var(--lumen-color-muted)', overflowWrap: 'anywhere' }}>{variable}</code>
      <span style={{ fontSize: 'var(--lumen-font-size-xs)', color: 'var(--lumen-color-muted)' }}>{note}</span>
    </div>
  );
}

function TokensPage() {
  const { probes, vars } = useThemeVars();

  return (
    <div
      style={{
        fontFamily: 'var(--lumen-font-family)',
        color: 'var(--lumen-color-text)',
        background: 'var(--lumen-color-paper)',
        lineHeight: 'var(--lumen-line-height-normal)',
        padding: 'clamp(var(--lumen-space-4), 5vw, var(--lumen-space-12))',
        minHeight: '100vh',
        boxSizing: 'border-box',
      }}
    >
      {probes}
      <div style={{ maxWidth: 1120 }}>
        <h1 style={{ fontFamily: 'var(--lumen-font-family-display)', fontSize: 'var(--lumen-font-size-3xl)', lineHeight: 'var(--lumen-line-height-tight)', letterSpacing: '-0.02em', margin: 0 }}>
          Lumen Energy tokens
        </h1>
        <p style={{ color: 'var(--lumen-color-muted)', marginTop: 'var(--lumen-space-3)', maxWidth: 680 }}>
          Values are read live from <code style={mono}>src/tokens.css</code> for both themes, whichever theme this page is shown in. Contrast follows WCAG 2.2: 4.5:1 for text, 3:1 for control edges and focus rings.
        </p>

        <h2 style={h2}>Colour</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 'var(--lumen-space-4)' }}>
          {colors.map((c) => (
            <ColorCard key={c.variable} token={c} vars={vars} />
          ))}
        </div>

        <h2 style={h2}>Typefaces</h2>
        <div>
          {fonts.map((f) => (
            <div key={f.name} style={row}>
              <Label name={`${f.name}: ${f.family}`} variable={f.variable} note={f.usage} />
              <span style={{ fontFamily: `var(${f.variable})`, fontSize: 'var(--lumen-font-size-xl)', fontWeight: f.weight, lineHeight: 'var(--lumen-line-height-tight)' }}>{f.sample}</span>
            </div>
          ))}
        </div>

        <h2 style={h2}>Type scale</h2>
        <div>
          {typeScale.map((t) => (
            <div key={t.name} style={row}>
              <Label name={t.name} variable={t.variable} note={`${t.px}px / ${t.px / 16}rem · ${t.display ? 'Display' : 'Body'} · line-height ${t.lineHeight}`} />
              <span
                style={{
                  fontFamily: t.display ? 'var(--lumen-font-family-display)' : 'var(--lumen-font-family)',
                  fontSize: `var(${t.variable})`,
                  fontWeight: t.display ? 700 : 400,
                  lineHeight: `var(--lumen-line-height-${t.lineHeight})`,
                  letterSpacing: t.display ? '-0.01em' : undefined,
                }}
              >
                Clean power, clearly priced
              </span>
            </div>
          ))}
        </div>

        <h2 style={h2}>Radius and elevation</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--lumen-space-6)' }}>
          {radii.map((r) => (
            <div key={r.name} style={{ display: 'grid', gap: 'var(--lumen-space-3)', width: 180 }}>
              <div style={{ height: 72, background: 'var(--lumen-color-surface)', border: '1px solid var(--lumen-color-border-strong)', borderRadius: `var(${r.variable})` }} aria-hidden />
              <Label name={r.name} variable={r.variable} note={r.usage} />
            </div>
          ))}
          <div style={{ display: 'grid', gap: 'var(--lumen-space-3)', width: 180 }}>
            <div style={{ height: 72, background: 'var(--lumen-color-surface)', borderRadius: 'var(--lumen-radius-lg)', boxShadow: 'var(--lumen-shadow-floating)', border: '1px solid var(--lumen-color-border)' }} aria-hidden />
            <Label name="Floating shadow" variable="--lumen-shadow-floating" note="Launcher, window, popover and sheet. Stronger in dark" />
          </div>
        </div>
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
