import type { ZodError } from 'zod';

// Converts a ZodError into { fieldName: firstMessage }, for wiring into each
// TextInput/SelectInput's `error` prop. Only keeps the first message per field.
export function fieldErrors<T extends string>(error: ZodError): Partial<Record<T, string>> {
  const result: Partial<Record<T, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as T | undefined;
    if (key !== undefined && !result[key]) result[key] = issue.message;
  }
  return result;
}
