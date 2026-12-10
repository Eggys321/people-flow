import { describe, expect, it } from 'vitest';
import { announcementSchema, fieldErrors, inviteSchema, teamSchema } from './index';

describe('announcementSchema', () => {
  it('accepts a valid announcement', () => {
    const result = announcementSchema.safeParse({
      title: 'Office closed Friday',
      message: 'We will be closed for the public holiday.',
      audience: 'all',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a title under 3 characters', () => {
    const result = announcementSchema.safeParse({ title: 'Hi', message: 'Long enough message', audience: 'all' });
    expect(result.success).toBe(false);
  });

  it('rejects a message under 10 characters', () => {
    const result = announcementSchema.safeParse({ title: 'Heads up', message: 'too short', audience: 'all' });
    expect(result.success).toBe(false);
  });

  it('rejects an empty audience', () => {
    const result = announcementSchema.safeParse({ title: 'Heads up', message: 'Long enough message', audience: '' });
    expect(result.success).toBe(false);
  });
});

describe('inviteSchema / teamSchema', () => {
  it('allows a blank email (unfilled row)', () => {
    expect(inviteSchema.safeParse({ email: '', role: 'hr_admin' }).success).toBe(true);
  });

  it('rejects a non-empty, invalid email', () => {
    expect(inviteSchema.safeParse({ email: 'not-an-email', role: 'hr_admin' }).success).toBe(false);
  });

  it('rejects any role other than hr_admin — this step is HR-admin only', () => {
    expect(inviteSchema.safeParse({ email: 'colleague@example.com', role: 'employee' }).success).toBe(false);
  });

  it('accepts a mix of blank and valid rows in teamSchema', () => {
    const result = teamSchema.safeParse({
      invites: [
        { email: '', role: 'hr_admin' },
        { email: 'colleague@example.com', role: 'hr_admin' },
      ],
    });
    expect(result.success).toBe(true);
  });
});

describe('fieldErrors', () => {
  it('keeps only the first message per field', () => {
    const result = announcementSchema.safeParse({ title: '', message: '', audience: '' });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = fieldErrors<'title' | 'message' | 'audience'>(result.error);
    expect(Object.keys(errors)).toEqual(['title', 'message', 'audience']);
    expect(typeof errors.title).toBe('string');
  });
});
