import { formatNumber, formatViews, formatDuration, timeAgo } from '../../utils/formatNumber';

describe('formatNumber', () => {
  test('formats numbers under 1000', () => {
    expect(formatNumber(500)).toBe('500');
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(999)).toBe('999');
  });

  test('formats thousands as K', () => {
    expect(formatNumber(1000)).toBe('1K');
    expect(formatNumber(1500)).toBe('1.5K');
    expect(formatNumber(12345)).toBe('12.3K');
  });

  test('formats millions as M', () => {
    expect(formatNumber(1000000)).toBe('1M');
    expect(formatNumber(2500000)).toBe('2.5M');
  });

  test('handles null/undefined', () => {
    expect(formatNumber(null)).toBe('0');
    expect(formatNumber(undefined)).toBe('0');
  });

  test('handles numeric string inputs', () => {
    expect(formatNumber('500')).toBe('500');
    expect(formatNumber('1500')).toBe('1.5K');
  });
});

describe('formatDuration', () => {
  test('formats seconds', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(61)).toBe('1:01');
    expect(formatDuration(3661)).toBe('61:01');
  });

  test('handles invalid input', () => {
    expect(formatDuration(null)).toBe('0:00');
    expect(formatDuration('abc')).toBe('0:00');
  });
});

describe('timeAgo', () => {
  test('returns relative time', () => {
    expect(timeAgo(Date.now())).toBe('Just now');
  });
});
