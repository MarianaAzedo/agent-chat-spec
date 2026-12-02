import { BoltIcon, HeadsetIcon } from '../icons/icons';
import type { AssistantId } from './assistants';

/** The assistant's icon. The default assistant uses the Lumen initial. */
export function AssistantIcon({ id }: { id: AssistantId }) {
  if (id === 'sales') return <BoltIcon />;
  if (id === 'support') return <HeadsetIcon />;
  return <>L</>;
}
