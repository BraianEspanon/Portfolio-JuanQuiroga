import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { Service } from '@/types/portfolio';
import { Container } from '@/components/layout/Container';
import { PillButton } from '@/components/ui/PillButton';
import { SocialIcon } from '@/components/ui/SocialIcon';
import { buildWhatsAppUrl } from '@/lib/videoUtils';

interface ServicesProps {
  services: Service[];
  whatsappNumber?: string;
}

export function Services({ services, whatsappNumber }: ServicesProps) {
  if (services.length === 0 && !whatsappNumber) return null;

  const whatsappUrl = whatsappNumber
    ? buildWhatsAppUrl(
        whatsappNumber,
        'Hola Juan! Vi tu portfolio y me gustaría consultarte por un proyecto audiovisual.',
      )
    : null;

  return (
    <section id="servicios" aria-labelledby="services-heading" className="scroll-mt-10 py-4">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="services-heading"
            className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Servicios
          </h2>

          {services.length > 0 && (
            <ul className="mt-8 grid gap-3 text-left sm:grid-cols-2">
              {services.map((service, index) => (
                <motion.li
                  key={service._id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 backdrop-blur-xs"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-bright/25 text-blue-300"
                  >
                    <Check className="size-3.5" strokeWidth={2.5} />
                  </span>
                  <div className="space-y-1">
                    <p className="font-display text-sm font-semibold text-white sm:text-[15px]">
                      {service.title}
                    </p>
                    {service.description && (
                      <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                        {service.description}
                      </p>
                    )}
                  </div>
                </motion.li>
              ))}
            </ul>
          )}

          {whatsappUrl && (
            <div className="mt-9">
              <PillButton href={whatsappUrl} target="_blank" rel="noreferrer">
                <SocialIcon platform="whatsapp" className="size-5" />
                Contactame
              </PillButton>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
