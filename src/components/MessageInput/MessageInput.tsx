import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { useAssistant } from '../assistant/assistantContext';
import { SendIcon } from '../icons/icons';
import '../shared/shared.css';
import './MessageInput.css';

export type MessageInputProps = {
  onSend: (text: string) => void;
  /** The assistant is typing or streaming. The customer can still type, but Send waits. */
  busy?: boolean;
  /** Called with the reason when someone tries to send while busy (announce it) */
  onBlockedSend?: (reason: string) => void;
  placeholder?: string;
  /** Exposes the text field, so the chat window can move focus here */
  ref?: Ref<HTMLTextAreaElement>;
};

/**
 * Text field + Send. Enter sends, Shift+Enter adds a new line.
 * Send is never `disabled` (disabled buttons can't be focused or explain themselves);
 * it uses aria-disabled and a visible reason instead.
 */
export function MessageInput({ onSend, busy = false, onBlockedSend, placeholder = 'Type your message', ref }: MessageInputProps) {
  const assistant = useAssistant();
  const [value, setValue] = useState('');
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const fieldId = useId();
  const hintId = useId();

  useImperativeHandle(ref, () => fieldRef.current as HTMLTextAreaElement, []);

  const empty = value.trim() === '';
  const canSend = !busy && !empty;
  const busyHint = `${assistant.name} is still answering. You can send when it finishes, or press Stop.`;
  const showHint = busy && !empty;

  // Grow with the text, up to the max height set in CSS.
  // Starts at one row (rows={1}); only grows when the text needs more room.
  // Skips measuring while hidden (e.g. before the dialog opens), when everything measures 0.
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    field.style.height = 'auto';
    if (field.scrollHeight > field.clientHeight) {
      const borders = field.offsetHeight - field.clientHeight;
      field.style.height = `${field.scrollHeight + borders}px`;
    }
  }, [value]);

  function submit() {
    if (empty) return;
    if (busy) {
      onBlockedSend?.(busyHint);
      return;
    }
    onSend(value.trim());
    setValue('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: don't send while an input method (e.g. Japanese) is mid-word
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      className="lumen-input"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor={fieldId} className="lumen-visually-hidden">
        Message
      </label>
      <div className="lumen-input__row">
        <textarea
          ref={fieldRef}
          id={fieldId}
          className="lumen-input__field"
          rows={1}
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-describedby={showHint ? hintId : undefined}
        />
        <button type="submit" className="lumen-input__send" aria-disabled={!canSend} aria-describedby={showHint ? hintId : undefined}>
          <SendIcon />
          <span className="lumen-visually-hidden">Send</span>
        </button>
      </div>
      {showHint && (
        <p id={hintId} className="lumen-input__hint">
          {busyHint}
        </p>
      )}
    </form>
  );
}
