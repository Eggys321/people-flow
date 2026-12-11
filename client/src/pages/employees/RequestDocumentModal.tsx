import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { DocumentType, EmployeeDocument } from '@people-flow/shared';
import { Button, Modal } from '@/components';
import { IconPaperclip, IconX } from '@/components/icons/DashboardIcons';
import { REQUESTABLE_DOCUMENT_TYPES } from '@/lib/documentDisplay';
import { employeeDocumentService } from '@/services/employeeDocumentService';

export function RequestDocumentModal({
  organizationId,
  employeeId,
  open,
  onClose,
}: {
  organizationId: string;
  employeeId: string;
  open: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Set<DocumentType>>(new Set());
  const [attachments, setAttachments] = useState<Partial<Record<DocumentType, File>>>({});
  const fileInputRefs = useRef<Partial<Record<DocumentType, HTMLInputElement | null>>>({});

  const requestMutation = useMutation({
    mutationFn: () =>
      employeeDocumentService.requestDocuments(
        organizationId,
        employeeId,
        REQUESTABLE_DOCUMENT_TYPES.filter((item) => selected.has(item.type)).map((item) => {
          const file = attachments[item.type];
          return {
            type: item.type,
            name: item.label,
            ...(file ? { fileName: file.name, fileUrl: URL.createObjectURL(file) } : {}),
          };
        })
      ),
    onSuccess: (created) => {
      queryClient.setQueryData<EmployeeDocument[]>(['employeeDocuments', employeeId], (old) =>
        old ? [...created, ...old] : old
      );
      resetAndClose();
    },
  });

  function resetAndClose() {
    setSelected(new Set());
    setAttachments({});
    onClose();
  }

  function toggle(type: DocumentType) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  function attachFile(type: DocumentType, file: File | null) {
    if (!file) return;
    setAttachments((prev) => ({ ...prev, [type]: file }));
    setSelected((prev) => new Set(prev).add(type));
  }

  function removeFile(type: DocumentType) {
    setAttachments((prev) => {
      const next = { ...prev };
      delete next[type];
      return next;
    });
  }

  return (
    <Modal open={open} onClose={resetAndClose}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold tracking-[-0.3px] text-text">Request document</h2>
          <p className="text-sm text-text-muted">
            Select which documents to request from this employee. If the employee needs to sign something, attach the
            blank form — it'll be sent along with the request.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {REQUESTABLE_DOCUMENT_TYPES.map((item) => {
            const checked = selected.has(item.type);
            const file = attachments[item.type];
            return (
              <div
                key={item.type}
                className={`flex flex-col gap-2.5 rounded-xl border-2 px-4 py-3 transition-colors ${
                  checked ? 'border-primary bg-primary/5' : 'border-border'
                }`}
              >
                <div className="flex items-center gap-3">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                    <input type="checkbox" checked={checked} onChange={() => toggle(item.type)} className="sr-only" />
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-md border-2 ${
                        checked ? 'border-primary bg-primary' : 'border-border bg-white'
                      }`}
                    >
                      {checked && (
                        <svg viewBox="0 0 16 16" fill="none" className="size-3">
                          <path
                            d="M3 8.5L6.5 12L13 4.5"
                            stroke="white"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                    <span className="truncate text-sm font-semibold text-text">{item.label}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRefs.current[item.type]?.click()}
                    className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
                  >
                    <IconPaperclip className="size-3.5" />
                    {file ? 'Replace' : 'Attach file'}
                  </button>
                  <input
                    ref={(el) => {
                      fileInputRefs.current[item.type] = el;
                    }}
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.docx"
                    onChange={(e) => attachFile(item.type, e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </div>
                {file && (
                  <div className="ml-8 flex min-w-0 items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs">
                    <span className="min-w-0 flex-1 truncate text-text-muted">{file.name}</span>
                    <button
                      type="button"
                      aria-label="Remove attachment"
                      onClick={() => removeFile(item.type)}
                      className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-text-muted hover:bg-surface-tint hover:text-red-500"
                    >
                      <IconX className="size-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={selected.size === 0}
            loading={requestMutation.isPending}
            onClick={() => requestMutation.mutate()}
          >
            Send request
          </Button>
        </div>
      </div>
    </Modal>
  );
}
