import './MessageBubble.css';

/** The small "L" circle shown next to everything the Lumen assistant says. Decorative. */
export function AgentAvatar() {
  return (
    <span className="lumen-msg__avatar" aria-hidden="true">
      L
    </span>
  );
}
