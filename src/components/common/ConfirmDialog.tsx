import { Modal } from './Modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  tone?: 'danger' | 'default';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation dialog used before destructive actions (e.g. deleting a
 * doctor record). Wraps the generic Modal with a consistent layout.
 */
export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isLoading = false,
  tone = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} widthClassName="max-w-md">
      <div className="flex gap-3">
        {tone === 'danger' && (
          <div className="mt-0.5 shrink-0 text-red-500">
            <AlertTriangle size={22} />
          </div>
        )}
        <p className="text-sm text-navy-600 dark:text-navy-300">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn-outline" onClick={onCancel} disabled={isLoading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={tone === 'danger' ? 'btn-danger' : 'btn-primary'}
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
