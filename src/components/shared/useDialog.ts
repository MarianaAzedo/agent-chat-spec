import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Options = {
  /** Modal: the rest of the page is blocked (inert) and focus is trapped. */
  modal: boolean;
  /** Called on Escape. The parent decides whether to unmount. */
  onClose: () => void;
  /** Element to focus when the dialog opens */
  initialFocus?: RefObject<HTMLElement | null>;
};

/**
 * Opens a native <dialog> while the component is mounted.
 * - modal: uses showModal() so the page behind is inert, and keeps Tab inside.
 * - non-modal: uses show(); the page stays usable.
 * - Escape calls onClose in both cases.
 * Returning focus afterwards is the parent's job (it knows where focus should go).
 */
export function useDialog(ref: RefObject<HTMLDialogElement | null>, { modal, onClose, initialFocus }: Options) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (dialog.open) dialog.close();
    if (modal) dialog.showModal();
    else dialog.show();
    initialFocus?.current?.focus();

    // Escape on a modal dialog fires "cancel"; keep React in charge of closing.
    const onCancel = (e: Event) => {
      e.preventDefault();
      onCloseRef.current();
    };
    // Some browsers close the dialog without "cancel" (e.g. repeated Escape): sync state.
    const onNativeClose = () => onCloseRef.current();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modal) {
        e.preventDefault();
        onCloseRef.current();
      }
      if (e.key === 'Tab' && modal) {
        // Focus trap: wrap from last to first and back.
        const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    dialog.addEventListener('cancel', onCancel);
    dialog.addEventListener('close', onNativeClose);
    dialog.addEventListener('keydown', onKeyDown);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      dialog.removeEventListener('close', onNativeClose);
      dialog.removeEventListener('keydown', onKeyDown);
      if (dialog.open) dialog.close();
    };
    // Re-run only when switching between modal and non-modal (e.g. rotating a phone)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal]);
}
