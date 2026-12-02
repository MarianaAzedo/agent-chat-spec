/*
 * Icons, from lucide-react with one consistent stroke. All are decorative
 * (aria-hidden); the control around them always carries the accessible name.
 * Size follows the font size (see icons.css).
 */
import {
  ArrowUp,
  CircleAlert,
  Copy,
  ExternalLink,
  Headphones,
  MessageCircle,
  RotateCcw,
  Square,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import './icons.css';

const STROKE = 1.75;

function make(Icon: LucideIcon) {
  const Wrapped = () => <Icon className="lumen-icon" strokeWidth={STROKE} aria-hidden="true" focusable="false" />;
  Wrapped.displayName = `${Icon.displayName ?? 'Lucide'}Icon`;
  return Wrapped;
}

/** Lumen Plans: energy / switching */
export const BoltIcon = make(Zap);
/** Lumen Support: help with your account */
export const HeadsetIcon = make(Headphones);
/** Launcher */
export const ChatIcon = make(MessageCircle);
export const CloseIcon = make(X);
export const SendIcon = make(ArrowUp);
export const CopyIcon = make(Copy);
export const RetryIcon = make(RotateCcw);
export const StopIcon = make(Square);
export const AlertIcon = make(CircleAlert);
export const ExternalLinkIcon = make(ExternalLink);
