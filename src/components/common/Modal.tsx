import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Optional max width class, defaults to a comfortable form width. */
  widthClassName?: string;
}

/**
 * Generic, accessible modal dialog. Closes on Escape and backdrop click.
 * Body content is fully controlled by the caller via `children`.
 */
export function Modal({ isOpen, title, onClose, children, widthClassName = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${widthClassName} max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-card dark:bg-navy-900`}>
        <div className="flex items-center justify-between border-b border-navy-100 px-5 py-4 dark:border-navy-800">
          <h2 id="modal-title" className="text-lg font-semibold text-navy-900 dark:text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-full p-1 text-navy-400 hover:bg-navy-50 hover:text-navy-700 dark:hover:bg-navy-800 dark:hover:text-navy-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
