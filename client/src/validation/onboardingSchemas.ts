import { z } from 'zod';

export const organisationSchema = z.object({
  name: z.string().trim().min(2, 'Enter your organisation name'),
  industry: z.string().min(1, 'Select an industry'),
});

export type OrganisationFormValues = z.infer<typeof organisationSchema>;

export const detailsSchema = z.object({
  location: z.string().trim().min(2, 'Enter a location'),
  companySize: z.string().min(1, 'Select a company size'),
});

export type DetailsFormValues = z.infer<typeof detailsSchema>;

export const inviteSchema = z.object({
  // Empty string is allowed — an invite row can be left blank and is filtered
  // out before saving. If filled in, it must be a real email address.
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email')]),
  // The Team step only ever invites HR admins — employees are invited later
  // from the Employees screen, not during onboarding (see TeamStep.tsx).
  role: z.literal('hr_admin'),
});

export const teamSchema = z.object({
  invites: z.array(inviteSchema),
});

export type TeamFormValues = z.infer<typeof teamSchema>;
