import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge conditional class names, later Tailwind utilities winning over
 * conflicting earlier ones. Every UI primitive funnels its `class` prop
 * through this so a caller can always override component defaults.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
