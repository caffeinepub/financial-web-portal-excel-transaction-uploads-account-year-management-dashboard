import type { Time } from '../backend';

const NANOSECONDS_PER_MILLISECOND = 1_000_000n;

export function dateToTime(date: Date): Time {
  return BigInt(date.getTime()) * NANOSECONDS_PER_MILLISECOND;
}

export function timeToDate(time: Time): Date {
  return new Date(Number(time / NANOSECONDS_PER_MILLISECOND));
}

export function formatTime(time: Time): string {
  const date = timeToDate(time);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
