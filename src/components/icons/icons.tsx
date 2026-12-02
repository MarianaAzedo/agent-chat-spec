/*
 * Simple line icons. All are decorative (aria-hidden); the control around
 * them always carries the accessible name. Size follows the font size.
 */
import type { SVGProps } from 'react';
import './icons.css';

function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      className="lumen-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}

/** Lumen Plans: energy / switching */
export const BoltIcon = () => (
  <Svg>
    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" stroke="none" />
  </Svg>
);

/** Lumen Support: help with your account */
export const HeadsetIcon = () => (
  <Svg>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <path d="M4 15h3v5H5a1 1 0 0 1-1-1v-4zM20 15h-3v5h2a1 1 0 0 0 1-1v-4z" fill="currentColor" />
    <path d="M18 20c0 1.1-1.3 2-3 2h-2" />
  </Svg>
);

export const ChatIcon = () => (
  <Svg>
    <path d="M4 5h16v11H9l-5 4V5z" />
  </Svg>
);

export const CloseIcon = () => (
  <Svg>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const SendIcon = () => (
  <Svg>
    <path d="M4 12 20 4l-6 16-2.5-6.5L4 12z" />
  </Svg>
);
