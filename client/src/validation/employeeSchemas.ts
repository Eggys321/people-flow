import { z } from 'zod';

const optionalEmail = z.union([z.literal(''), z.string().trim().email('Enter a valid email')]);

export const employeeSchema = z.object({
  // A single "Full name" field, matching the design — split into
  // firstName/lastName on submit (see splitFullName in EmployeeFormPage).
  fullName: z.string().trim().min(2, "Enter the employee's full name"),
  email: z.string().trim().email('Enter a valid work email'),
  personalEmail: optionalEmail,
  phone: z.string().trim().optional(),
  departmentId: z.string().min(1, 'Select a department'),
  managerId: z.string().optional(),
  title: z.string().trim().min(2, 'Enter a job title'),
  workArrangement: z.string().min(1, 'Select a work arrangement'),
  startDate: z.string().optional(),
  emergencyContactName: z.string().trim().optional(),
  emergencyContactPhone: z.string().trim().optional(),
  homeAddress: z.string().trim().optional(),
});

export type EmployeeFormValues = z.infer<typeof employeeSchema>;
