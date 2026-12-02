import { AgentAvatar } from '../MessageBubble/AgentAvatar';
import { useAssistant } from '../assistant/assistantContext';
import '../MessageBubble/MessageBubble.css';
import './TypingIndicator.css';

/**
 * "Thinking" state: the assistant is preparing a reply.
 * Renders an `<li>`; place it inside MessageList.
 * MessageList's live region announces it once, so this element is not a live region itself.
 */
export function TypingIndicator() {
  const assistant = useAssistant();
  return (
    <li className="lumen-msg lumen-msg--agent">
      <AgentAvatar />
      <div className="lumen-msg__body">
        <div className="lumen-msg__bubble lumen-typing">
          <span className="lumen-typing__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {/* Hidden visually by default; shown as text when reduced motion is on */}
          <span className="lumen-typing__label">{assistant.name} is typing</span>
        </div>
      </div>
    </li>
  );
}
