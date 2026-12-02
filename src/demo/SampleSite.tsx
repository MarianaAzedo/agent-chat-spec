/*
 * DEMO ONLY. A fictional Lumen Energy web page, used as the background in
 * stories so the chat is seen in context. Not part of the chat spec: don't
 * ship it. Uses the same tokens and fonts as the components.
 */
import type { ReactNode } from 'react';
import '../components/shared/shared.css';
import './SampleSite.css';

const PLANS = [
  { name: 'Fixed Saver', price: '£68', line: 'One price per unit for 12 months. No surprises.' },
  { name: 'Smart Flex', price: '£74', line: 'Cheaper rates at night, with a smart meter.' },
  { name: 'Green 100', price: '£81', line: '100% renewable electricity, from wind and solar.' },
];

/** The sample page. Put the chat (launcher, window) inside as children. */
export function SampleSite({ children }: { children?: ReactNode }) {
  return (
    <div className="sample-site">
      <header className="sample-site__header">
        <nav className="sample-site__nav" aria-label="Main">
          <a className="sample-site__logo" href="#home" aria-label="Lumen home">
            Lumen<span aria-hidden="true">.</span>
          </a>
          <ul className="sample-site__links">
            <li>
              <a href="#plans">Plans</a>
            </li>
            <li>
              <a href="#help">Help</a>
            </li>
            <li>
              <a href="#sign-in">Sign in</a>
            </li>
          </ul>
        </nav>
      </header>

      <main className="sample-site__main">
        <section className="sample-site__hero" aria-labelledby="sample-hero-title">
          <h1 id="sample-hero-title">Switch to Lumen</h1>
          <p>Clean energy at a clear price. Switching takes five minutes, and we handle the rest.</p>
          <a className="sample-site__button" href="#switch">
            Compare plans
          </a>
        </section>

        <section className="sample-site__plans" aria-labelledby="sample-plans-title">
          <h2 id="sample-plans-title">Our plans</h2>
          <ul>
            {PLANS.map((p) => (
              <li key={p.name} className="sample-site__card">
                <h3>{p.name}</h3>
                <p className="sample-site__price">
                  {p.price}
                  <span> a month</span>
                </p>
                <p className="sample-site__line">{p.line}</p>
                <a className="sample-site__link" href={`#${p.name.toLowerCase().replace(/\s+/g, '-')}`}>
                  See plan<span className="lumen-visually-hidden">: {p.name}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="sample-site__note">Typical monthly cost for a one-bedroom home. Example prices only.</p>
        </section>
      </main>

      <footer className="sample-site__footer">
        <p>Lumen Energy is a fictional company, for this demo only.</p>
        <ul>
          <li>
            <a href="#privacy">Privacy</a>
          </li>
          <li>
            <a href="#accessibility">Accessibility</a>
          </li>
          <li>
            <a href="#contact">Contact us</a>
          </li>
        </ul>
      </footer>

      {children}
    </div>
  );
}
