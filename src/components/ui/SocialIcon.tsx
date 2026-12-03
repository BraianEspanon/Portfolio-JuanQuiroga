import { Globe, Mail } from 'lucide-react';
import type { SocialPlatform } from '@/types/portfolio';

interface SocialIconProps {
  platform: SocialPlatform | 'email';
  className?: string;
}

export function SocialIcon({ platform, className = 'size-5' }: SocialIconProps) {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
        </svg>
      );
    case 'behance':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M8.84 10.89c1.05-.36 1.63-1.14 1.63-2.25 0-1.93-1.45-2.64-3.42-2.64H2v12h5.35c2.25 0 3.74-1.09 3.74-3.41 0-1.69-.82-2.97-2.25-3.7ZM4.46 8.05h2.25c.86 0 1.44.36 1.44 1.18 0 .88-.61 1.24-1.48 1.24H4.46V8.05Zm2.42 7.89H4.46v-3.51h2.46c1.08 0 1.71.47 1.71 1.76 0 1.26-.64 1.75-1.75 1.75ZM19.57 7.1h-4.74V8.5h4.74V7.1Zm-2.3 2.38c-2.64 0-4.46 1.94-4.46 4.53 0 2.75 1.76 4.46 4.52 4.46 1.96 0 3.44-.89 4.08-2.65h-2.16c-.29.59-.96.95-1.83.95-1.31 0-2.17-.77-2.27-2.14h6.45c.14-3.16-1.42-5.15-4.33-5.15Zm-2.1 3.55c.13-1.08.9-1.83 2.04-1.83 1.17 0 1.91.74 2.02 1.83h-4.06Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'vimeo':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.97 7.33c-.09 1.97-1.47 4.66-4.13 8.07-2.75 3.55-5.08 5.33-6.98 5.33-1.18 0-2.18-1.09-2.99-3.27-.54-2-1.09-4-1.63-6-.6-2.18-1.25-3.27-1.94-3.27-.15 0-.68.32-1.59.95L1.8 7.9c1-.88 1.98-1.76 2.94-2.64 1.33-1.15 2.33-1.75 2.99-1.81 1.57-.15 2.54.92 2.9 3.22.39 2.48.66 4.02.81 4.63.45 2.05.95 3.08 1.5 3.08.42 0 1.06-.67 1.91-2 .85-1.33 1.3-2.34 1.36-3.04.12-1.15-.33-1.73-1.36-1.73-.48 0-.98.11-1.49.33.99-3.24 2.88-4.82 5.68-4.73 2.07.06 3.05 1.4 2.93 4.12Z" />
        </svg>
      );
    case 'email':
      return <Mail className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
