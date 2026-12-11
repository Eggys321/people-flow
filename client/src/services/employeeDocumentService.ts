import type { DocumentType, EmployeeDocument } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Employee Documents section.

export const employeeDocumentService = {
  async list(employeeId: string): Promise<EmployeeDocument[]> {
    await delay(150);
    return db.getEmployeeDocuments(employeeId);
  },
  async create(input: Omit<EmployeeDocument, 'id' | 'status' | 'requestedAt' | 'uploadedAt'>): Promise<EmployeeDocument> {
    await delay();
    return db.createEmployeeDocument(input);
  },
  async remove(documentId: string): Promise<{ success: true }> {
    await delay();
    db.deleteEmployeeDocument(documentId);
    return { success: true };
  },
  async requestDocuments(
    organizationId: string,
    employeeId: string,
    items: { type: DocumentType; name: string; fileName?: string; fileUrl?: string }[]
  ): Promise<EmployeeDocument[]> {
    await delay();
    // Mock: no real notification/email yet — see api-contract.md.
    return db.requestEmployeeDocuments(organizationId, employeeId, items);
  },
  async fulfill(documentId: string, file: File): Promise<EmployeeDocument> {
    await delay();
    const updated = db.fulfillEmployeeDocument(documentId, file.name, URL.createObjectURL(file));
    if (!updated) throw new Error('Document not found.');
    return updated;
  },
};
