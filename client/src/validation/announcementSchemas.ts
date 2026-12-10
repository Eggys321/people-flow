import { z } from 'zod';

export const announcementSchema = z.object({
  title: z.string().trim().min(3, 'Enter a title'),
  message: z.string().trim().min(10, 'Write a message'),
  audience: z.string().min(1, 'Select an audience'),
});

export type AnnouncementFormValues = z.infer<typeof announcementSchema>;
