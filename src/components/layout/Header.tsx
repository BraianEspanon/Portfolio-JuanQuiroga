import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { Check, Copy, Film, Menu, X } from 'lucide-react';
import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import type { SiteSettings } from '@/types/portfolio';
import { SocialIcon } from '@/components/ui/SocialIcon';
import {
  buildSectionLinks,
  computeHeaderScrollFade,
  extractBrandName,
  resolveHeaderContacts,
} from '@/lib/navigation';
import { getOptimizedImageUrl } from '@/lib/sanityImage';

interface HeaderProps {
  settings: SiteSettings | null;
  hasReels: boolean;
  hasShortFilms: boolean;
  hasServices: boolean;
}

const DESKTOP_BREAKPOINT_PX = 768;

export const Header = memo(function Header({
  settings,
  hasReels,
  hasShortFilms,
  hasServices,
}: HeaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [isInteractive, setIsInteractive] = useState(() =>
    typeof window === 'undefined' ? true : computeHeaderScrollFade(window.scrollY).isInteractive,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);

  const scrollOpacity = useTransform(scrollY, (y) => computeHeaderScrollFade(y).opacity);
  const scrollTranslateY = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : computeHeaderScrollFade(y).translateY,
  );

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextInteractive = computeHeaderScrollFade(latest).isInteractive;
    setIsInteractive((prev) => (prev === nextInteractive ? prev : nextInteractive));
  });

  const sections = useMemo(
    () => buildSectionLinks({ hasReels, hasShortFilms, hasServices }),
    [hasReels, hasShortFilms, hasServices],
  );

  const { primaryCta, quickLinks, emailAddress } = useMemo(
    () => resolveHeaderContacts(settings),
    [settings],
  );

  const brandName = extractBrandName(settings?.heroTitle);
  const avatarUrl = getOptimizedImageUrl(settings?.avatar, 96, 85);

  const desktopQuickLinks = quickLinks.slice(0, 3);
  const mobileSocialChips = emailAddress
    ? quickLinks.filter((item) => item.platform !== 'email')
    : quickLinks;
  const hasMobileMenuContent =
    sections.length > 0 || Boolean(emailAddress) || mobileSocialChips.length > 0;

  // Bloquea el scroll de fondo mientras el menú mobile está abierto
  useLayoutEffect(() => {
    if (!mobileMenuOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [mobileMenuOpen]);

  // Cierra el menú mobile con Escape o al pasar a viewport desktop
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  const handleMobileJump = (event: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (!mobileMenuOpen) return;

    event.preventDefault();
    setMobileMenuOpen(false);

    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
    window.requestAnimationFrame(() => {
      if (targetId === 'inicio') {
        window.scrollTo({ top: 0, behavior });
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior });
      }
      window.history.replaceState(null, '', `#${targetId}`);
    });
  };

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (!emailAddress || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(emailAddress);
      setEmailCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setEmailCopied(false);
      }, 2000);
    } catch {
      // Silencioso si el navegador bloquea el portapapeles
    }
  };

  const canInteract = isInteractive || mobileMenuOpen;

  return (
    <>
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            key="mobile-header-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 touch-none overscroll-none bg-black/50 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>

      <m.header
        style={
          mobileMenuOpen
            ? { opacity: 1, y: 0 }
            : { opacity: scrollOpacity, y: scrollTranslateY }
        }
        onFocusCapture={() => {
          if (!isInteractive) {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          }
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3 will-change-[transform,opacity] sm:px-6 sm:pt-4"
      >
        <div
          className={`mx-auto flex h-13 max-w-5xl items-center justify-between gap-2 rounded-full border border-white/15 bg-[#14161e]/72 px-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.42)] ring-1 ring-inset ring-white/[0.06] backdrop-blur-xl sm:h-14 sm:px-3.5 ${
            canInteract ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {/* Marca / Avatar para volver al inicio */}
          <a
            href="#inicio"
            onClick={(event) => handleMobileJump(event, 'inicio')}
            aria-label={`Volver al inicio — ${brandName}`}
            className="flex min-w-0 items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={settings?.avatar?.alt || brandName}
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-full border border-white/15 object-cover"
              />
            ) : (
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80">
                <Film className="size-4" strokeWidth={1.75} />
              </span>
            )}
            <span className="truncate font-display text-sm font-semibold tracking-tight text-white">
              {brandName}
            </span>
          </a>

          {/* Navegación de secciones (Desktop) */}
          {sections.length > 0 && (
            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-1 md:flex"
            >
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-muted transition-colors duration-200 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {section.label}
                </a>
              ))}
            </nav>
          )}

          {/* Acciones de contacto (Desktop) */}
          <div className="hidden items-center gap-1.5 md:flex">
            {desktopQuickLinks.map((item, index) => {
              const titleText =
                item.platform === 'email' && emailAddress ? emailAddress : item.label;
              const ariaLabel =
                item.platform === 'email' && emailAddress
                  ? `Enviar email a ${emailAddress}`
                  : item.label;

              return (
                <a
                  key={item.key}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  title={titleText}
                  aria-label={ariaLabel}
                  className={`size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80 transition duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    index >= 2 ? 'hidden lg:inline-flex' : 'inline-flex'
                  }`}
                >
                  <SocialIcon platform={item.platform} className="size-4" />
                </a>
              );
            })}

            {desktopQuickLinks.length > 0 && primaryCta && (
              <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/12" />
            )}

            {primaryCta && (
              <a
                href={primaryCta.href}
                target={primaryCta.external ? '_blank' : undefined}
                rel={primaryCta.external ? 'noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold tracking-tight text-[#1a1a1a] shadow-sm shadow-black/25 transition duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-4 lg:text-sm"
              >
                <SocialIcon platform={primaryCta.platform} className="size-4" />
                <span>{primaryCta.label}</span>
              </a>
            )}
          </div>

          {/* Acciones compactas + botón menú (Mobile) */}
          <div className="flex items-center gap-1.5 md:hidden">
            {primaryCta && (
              <a
                href={primaryCta.href}
                target={primaryCta.external ? '_blank' : undefined}
                rel={primaryCta.external ? 'noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold tracking-tight text-[#1a1a1a] shadow-sm shadow-black/25 transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <SocialIcon platform={primaryCta.platform} className="size-3.5" />
                <span>{primaryCta.label}</span>
              </a>
            )}

            {hasMobileMenuContent && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-header-menu"
                aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white transition hover:border-white/25 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Panel desplegable mobile */}
        <AnimatePresence>
          {mobileMenuOpen && hasMobileMenuContent && (
            <m.div
              id="mobile-header-menu"
              key="mobile-header-panel"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: 'easeOut' }}
              className="pointer-events-auto mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-[#14161e]/94 px-5 py-5 text-center shadow-2xl shadow-black/60 ring-1 ring-inset ring-white/[0.06] backdrop-blur-xl md:hidden"
            >
              {sections.length > 0 && (
                <nav aria-label="Secciones del portfolio" className="flex flex-col items-center">
                  <div className="mb-2.5 flex items-center justify-center gap-3">
                    <span aria-hidden="true" className="h-px w-6 bg-white/15" />
                    <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-ink-muted/80 uppercase">
                      Secciones
                    </p>
                    <span aria-hidden="true" className="h-px w-6 bg-white/15" />
                  </div>
                  <div className="flex w-full max-w-xs flex-col gap-1">
                    {sections.map((section) => (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        onClick={(event) => handleMobileJump(event, section.id)}
                        className="flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-white/[0.07] hover:text-white"
                      >
                        <span>{section.label}</span>
                      </a>
                    ))}
                  </div>
                </nav>
              )}

              {(emailAddress || mobileSocialChips.length > 0) && (
                <div
                  className={`flex flex-col items-center ${
                    sections.length > 0 ? 'mt-5 border-t border-white/10 pt-5' : ''
                  }`}
                >
                  <div className="mb-3 flex items-center justify-center gap-3">
                    <span aria-hidden="true" className="h-px w-6 bg-white/15" />
                    <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-ink-muted/80 uppercase">
                      Contacto
                    </p>
                    <span aria-hidden="true" className="h-px w-6 bg-white/15" />
                  </div>

                  {emailAddress && (
                    <div className="mb-3 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-1.5 pl-3.5">
                      <a
                        href={`mailto:${emailAddress}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-w-0 items-center gap-2 text-xs font-medium text-white/90 hover:text-white"
                      >
                        <SocialIcon platform="email" className="size-3.5 shrink-0 text-blue-300" />
                        <span className="truncate">{emailAddress}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copiar dirección de email"
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-white/85 transition hover:bg-white/15"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="size-3 text-emerald-300" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {mobileSocialChips.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2">
                      {mobileSocialChips.map((item) => (
                        <a
                          key={item.key}
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noreferrer' : undefined}
                          onClick={() => setMobileMenuOpen(false)}
                          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white/85 transition hover:border-white/25 hover:bg-white/12 hover:text-white"
                        >
                          <SocialIcon platform={item.platform} className="size-3.5" />
                          <span>{item.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </m.header>
    </>
  );
});
