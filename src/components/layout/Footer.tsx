import type { SiteSettings, SocialPlatform } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { buildWhatsAppUrl } from '@/lib/videoUtils';

interface FooterProps {
  settings: SiteSettings | null;
}

interface FooterLinkItem {
  key: string;
  platform: SocialPlatform | 'email';
  label: string;
  href: string;
  external: boolean;
}

export function Footer({ settings }: FooterProps) {
  const links: FooterLinkItem[] = [];

  for (const item of settings?.socialLinks ?? []) {
    links.push({
      key: item._key ?? `${item.platform}-${item.url}`,
      platform: item.platform,
      label: item.label,
      href: item.url,
      external: !item.url.startsWith('mailto:'),
    });
  }

  // Si cargó whatsappNumber y no lo duplicó en socialLinks, lo incluimos en el footer
  const hasWhatsAppInSocials = links.some((item) => item.platform === 'whatsapp');
  if (settings?.whatsappNumber && !hasWhatsAppInSocials) {
    links.push({
      key: 'footer-whatsapp',
      platform: 'whatsapp',
      label: 'WhatsApp',
      href: buildWhatsAppUrl(settings.whatsappNumber),
      external: true,
    });
  }

  // Si cargó email y no está en socialLinks como mailto:, lo incluimos en el footer
  const hasEmailInSocials = links.some((item) => item.href.startsWith('mailto:'));
  if (settings?.email && !hasEmailInSocials) {
    links.push({
      key: 'footer-email',
      platform: 'email',
      label: 'Email',
      href: `mailto:${settings.email}`,
      external: false,
    });
  }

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
      </Container>
    </footer>
  );
}
