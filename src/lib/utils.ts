import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names; tailwind-merge lets a caller's className override a component's defaults. */
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
