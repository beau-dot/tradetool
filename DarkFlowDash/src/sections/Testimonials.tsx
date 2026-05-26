import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    quote:
      "The Volume Profile alone paid for my Scalper subscription in the first week. The levels are uncannily accurate.",
    name: 'Marcus Chen',
    handle: '@marcus_trades',
    avatar: '/images/avatar-1.jpg',
  },
  {
    quote:
      "Switched from my old indicators to TradeTool's full suite. Better signals, cleaner UI, and the Discord community is actually helpful.",
    name: 'Sarah Williams',
    handle: '@sarahw_futures',
    avatar: '/images/avatar-2.jpg',
  },
  {
    quote:
      "As a full-time day trader, I need tools that don't lag. TradeTool's indicators are the most responsive I've used on TradingView.",
    name: 'David Park',
    handle: '@dpark_algos',
    avatar: '/images/avatar-3.jpg',
  },
];

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.testimonials-header', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.testimonials-header', start: 'top 85%' },
      });

      gsap.utils.toArray<HTMLElement>('.testimonial-card').forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 30,
          duration: 0.8,
          delay: i * 0.15,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 85%' },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="w-full py-24 lg:py-32"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="testimonials-header mb-16">
          <span
            className="font-mono text-xs uppercase tracking-[0.1em] block mb-4"
            style={{ color: 'var(--accent-primary)' }}
          >
            // TRADER VOICES
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter"
            style={{ color: 'var(--text-primary)' }}
          >
            Real traders, real results.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="testimonial-card rounded-lg p-8"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <p
                className="text-sm lg:text-base italic mb-6"
                style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 1.7,
                }}
              >
                "{t.quote}"
              </p>

              <div className="flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover"
                  loading="lazy"
                />
                <div>
                  <div
                    className="text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {t.name}
                  </div>
                  <div
                    className="font-mono text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t.handle}
                  </div>
                </div>
              </div>

              <div
                className="mt-4 text-sm tracking-widest"
                style={{ color: 'var(--accent-primary)' }}
              >
                ★★★★★
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
