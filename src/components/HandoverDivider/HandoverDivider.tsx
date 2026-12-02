import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';
import { HANDOVER_COPY } from './content';
import './HandoverDivider.css';

export type HandoverDividerProps = {
  /** The assistant the customer is now chatting with */
  to: ChoosableAssistantId;
};

/**
 * A small divider marking where another assistant took over the conversation.
 * Produced by the chat, not said by an assistant, so it has no avatar.
 * Renders an `<li>`; place it inside MessageList. The lines are decoration.
 */
export function HandoverDivider({ to }: HandoverDividerProps) {
  return <li className="lumen-handover">{HANDOVER_COPY.divider(ASSISTANTS[to].name)}</li>;
}
