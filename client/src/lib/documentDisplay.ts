import type { DocumentType } from '@people-flow/shared';

export const DOCUMENT_TYPE_LABEL: Record<DocumentType, string> = {
  contract: 'Contract',
  legal_agreement: 'Legal Agreement',
  identification: 'Identification',
  tax_form: 'Tax Form',
  other: 'Other',
};

// The Request Document modal's checkbox list — these specific names (not
// DOCUMENT_TYPE_LABEL's shorter ones) are what the admin sees and what gets
// stored as the resulting EmployeeDocument's `name`.
export const REQUESTABLE_DOCUMENT_TYPES: { type: DocumentType; label: string }[] = [
  { type: 'contract', label: 'Employment Contract' },
  { type: 'legal_agreement', label: 'NDA' },
  { type: 'identification', label: 'ID Verification' },
  { type: 'tax_form', label: 'Tax Form W-2' },
];
