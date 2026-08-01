import { useEffect, useRef, type ReactNode } from 'react';
import { IconX } from './icons';

interface SheetProps {
  open: boolean;
  title: string;
  /** Optional line under the title. */
  note?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Bottom sheet on mobile, centred dialog on wide screens. Focus is trapped
    while open and Escape always closes — nothing here should ever feel like a
    trap, especially the report and crisis surfaces. */
export function Sheet({ open, title, note, onClose, children }: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreTo.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus() ?? panel?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = prevOverflow;
      restoreTo.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sheet__scrim" onMouseDown={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sheet__grip" />
        <header className="sheet__head">
          <div className="sheet__headtext">
            <h2 className="sheet__title">{title}</h2>
            {note ? <p className="sheet__note">{note}</p> : null}
          </div>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Close">
            <IconX size={20} />
          </button>
        </header>
        <div className="sheet__body">{children}</div>
      </div>
    </div>
  );
}
