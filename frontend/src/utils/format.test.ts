import { describe, expect, it } from 'vitest';
import { formatINR, prettyStatus, statusBadgeClass } from './format';

describe('format utilities', () => {
  it('formats INR currency properly', () => {
    expect(formatINR(4290)).toContain('4,290');
  });

  it('converts underscore statuses to readable labels', () => {
    expect(prettyStatus('QUOTATION_SENT')).toBe('QUOTATION SENT');
    expect(prettyStatus('IN_STOCK')).toBe('IN STOCK');
  });

  it('maps statuses to badge styles', () => {
    expect(statusBadgeClass('IN_STOCK')).toContain('emerald');
    expect(statusBadgeClass('LOW_STOCK')).toContain('amber');
    expect(statusBadgeClass('REJECTED')).toContain('rose');
  });
});
