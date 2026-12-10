import type { ActivityLogEntry, Announcement, AnnouncementAudience } from '@people-flow/shared';
import { db } from '@/mocks/db';
import { delay } from './delay';

// Mock implementation of docs/api-contract.md's Announcements section.

export interface SendAnnouncementInput {
  organizationId: string;
  title: string;
  message: string;
  audience: AnnouncementAudience;
  audienceLabel: string; // e.g. "All staff" or "Engineering only" — avoids a department lookup in db.ts
  createdBy: string;
  actorName: string;
}

export const announcementService = {
  async send(input: SendAnnouncementInput): Promise<{ announcement: Announcement; activityEntry: ActivityLogEntry }> {
    await delay();
    return db.createAnnouncement(input);
  },
};
