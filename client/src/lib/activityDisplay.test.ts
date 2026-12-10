import { describe, expect, it, vi } from 'vitest';
import { formatNgn, timeAgo } from './activityDisplay';

describe('formatNgn', () => {
  it('formats with the naira sign and thousands separators', () => {
    expect(formatNgn(45000)).toBe('₦45,000');
    expect(formatNgn(0)).toBe('₦0');
  });
});

describe('timeAgo', () => {
  it('reports "just now" for timestamps under a minute old', () => {
    expect(timeAgo(new Date().toISOString())).toBe('just now');
  });

  it('reports minutes, hours, and days for older timestamps', () => {
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now);
    expect(timeAgo(new Date(now - 5 * 60_000).toISOString())).toBe('5m ago');
    expect(timeAgo(new Date(now - 3 * 60 * 60_000).toISOString())).toBe('3h ago');
    expect(timeAgo(new Date(now - 2 * 24 * 60 * 60_000).toISOString())).toBe('2d ago');
    vi.restoreAllMocks();
  });
});
