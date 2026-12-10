import { useEffect, type ReactNode } from 'react';

// Generic centered overlay dialog — closes on backdrop click or Escape.
// Reused by any future confirm/edit dialog, not just Send Announcement.
export function Modal({
  open,
  onClose,
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative max-h-[90vh] w-full max-w-110 overflow-y-auto rounded-2xl bg-white p-6 shadow-lg sm:p-7 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
