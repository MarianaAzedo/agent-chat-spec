import { useAssistant } from '../assistant/assistantContext';
import { AssistantIcon } from '../assistant/AssistantIcon';
import './MessageBubble.css';

/** The small circle shown next to everything the assistant says. Decorative. */
export function AgentAvatar() {
  const assistant = useAssistant();
  return (
    <span className={`lumen-msg__avatar lumen-msg__avatar--${assistant.id}`} aria-hidden="true">
      <AssistantIcon id={assistant.id} />
    </span>
  );
}
