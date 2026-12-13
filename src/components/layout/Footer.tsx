import { memo } from 'react';
import type { SiteSettings } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { buildContactLinks } from '@/lib/navigation';

const DEVELOPER_CREDIT = {
  name: 'Braian Españon',
  url: 'https://portfolio-braianespanon.com',
} as const;

interface FooterProps {
  settings: SiteSettings | null;
}

export const Footer = memo(function Footer({ settings }: FooterProps) {
  const links = buildContactLinks(settings);

  return (
    <footer className="pb-14 pt-6 text-center">
      <Container>
        {links.length > 0 && (
          <nav aria-label="Redes sociales y contacto" className="mb-8 flex flex-wrap justify-center gap-3">
            {links.map((item) => (
              <a
                key={item.key}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noreferrer' : undefined}
                aria-label={item.label}
                title={item.label}
                className="flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white hover:text-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <SocialIcon platform={item.platform} className="size-5" />
              </a>
            ))}
          </nav>
        )}

        <p className="text-xs text-ink-muted/80">
          © {new Date().getFullYear()} Juan Quiroga. All rights reserved.
        </p>

        <p className="mt-2 text-[11px] text-ink-muted/55">
          Desarrollado por{' '}
          <a
            href={DEVELOPER_CREDIT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-muted/75 underline decoration-white/20 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white/50 focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {DEVELOPER_CREDIT.name}
          </a>
        </p>
      </Container>
    </footer>
  );
});
