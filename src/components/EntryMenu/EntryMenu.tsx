import { useId, useRef } from 'react';
import { ASSISTANTS, type ChoosableAssistantId } from '../assistant/assistants';
import { AssistantIcon } from '../assistant/AssistantIcon';
import { CloseIcon } from '../icons/icons';
import { useDialog } from '../shared/useDialog';
import '../shared/shared.css';
import './EntryMenu.css';

export type EntryMenuProps = {
  onChoose: (assistant: ChoosableAssistantId) => void;
  /** Escape, the close button, or a click outside */
  onClose: () => void;
};

const OPTIONS: ChoosableAssistantId[] = ['sales', 'support'];

/**
 * "Chat with us" menu. A modal dialog: focus is trapped inside and Escape closes it.
 * Desktop: small popover above the launcher. Mobile (≤640px): bottom sheet.
 * The parent returns focus to the launcher when it closes.
 */
export function EntryMenu({ onChoose, onClose }: EntryMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const subtitleId = useId();

  useDialog(dialogRef, { modal: true, onClose, initialFocus: firstOptionRef });

  return (
    <dialog
      ref={dialogRef}
      className="lumen-entry"
      aria-labelledby={titleId}
      aria-describedby={subtitleId}
      // A click on the dialog element itself (not its contents) is a click on the backdrop
      onClick={(e) => e.target === dialogRef.current && onClose()}
    >
      {/* Mobile only: decorative sheet handle (CSS hides it on desktop) */}
      <span className="lumen-entry__handle" aria-hidden="true" />
      <div className="lumen-entry__inner">
        {/* A div, not <header>: a <header> here would be a second "banner" landmark on the host page */}
        <div className="lumen-entry__header">
          <div>
            <h2 id={titleId} className="lumen-entry__title">
              Chat with us
            </h2>
            <p id={subtitleId} className="lumen-entry__subtitle">
              Choose what you need help with
            </p>
          </div>
          <button type="button" className="lumen-icon-button" aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <ul className="lumen-entry__options">
          {OPTIONS.map((id, i) => {
            const a = ASSISTANTS[id];
            return (
              <li key={id}>
                {/* The accessible name is all the visible text (title, then description),
                    so voice control users can say what they see (WCAG 2.5.3 Label in Name). */}
                <button
                  ref={i === 0 ? firstOptionRef : undefined}
                  type="button"
                  className={`lumen-entry__option lumen-entry__option--${id}`}
                  onClick={() => onChoose(id)}
                >
                  <span className="lumen-entry__icon" aria-hidden="true">
                    <AssistantIcon id={id} />
                  </span>
                  <span className="lumen-entry__text">
                    <span className="lumen-entry__option-title">{a.menuTitle}</span>
                    <span className="lumen-entry__option-desc">{a.menuDescription}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="lumen-entry__note">To switch later, close the chat and choose again.</p>
      </div>
    </dialog>
  );
}
