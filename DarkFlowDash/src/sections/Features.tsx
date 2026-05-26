import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    title: 'Volume Profile Pro',
    description:
      'See where the real money is sitting. Our volume profile identifies high-probability support and resistance zones based on accumulated trading volume.',
    image: '/images/volume-profile.jpg',
    tag: 'FREE TIER',
    tagColor: 'var(--accent-primary)',
    span: 'md:col-span-2',
    imgHeight: 'h-60',
  },
  {
    title: 'Liquidity Swings',
    description:
      'Automatically map liquidity pools and swing points. Know where stop hunts happen before they do.',
    image: '/images/liquidity-swings.jpg',
    tag: 'FREE TIER',
    tagColor: 'var(--accent-primary)',
    span: 'md:col-span-1',
    imgHeight: 'h-48',
  },
  {
    title: 'Market Cipher',
    description:
      'Multi-timeframe confluence engine. Combines momentum, volatility, and trend signals into one clear action plan.',
    image: '/images/market-cipher.jpg',
    tag: 'PRO TIER',
    tagColor: 'var(--accent-secondary)',
    span: 'md:col-span-1',
    imgHeight: 'h-48',
  },
];

const featuredCard = {
  title: 'TradeTool Suite — The Complete Edge',
  description:
    'Our flagship indicator bundle. Includes real-time order flow analysis, smart money concepts, advanced divergence detection, and automated alert generation. This is what separates retail from institutional execution.',
  image: '/images/tradetool-suite.jpg',
  tag: 'INSTITUTIONAL',
  tagColor: 'var(--accent-primary)',
};

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.features-header', {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.features-header', start: 'top 85%' },
      });

      gsap.utils.toArray<HTMLElement>('.feature-card').forEach((card, i) => {
        gsap.from(card, {
          opacity: 0,
          y: 40,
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
      id="features"
      className="w-full py-24 lg:py-32"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="features-header mb-16">
          <span
            className="font-mono text-xs uppercase tracking-[0.1em] block mb-4"
            style={{ color: 'var(--accent-primary)' }}
          >
            // THE ARSENAL
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Tools built for serious traders.
          </h2>
          <p
            className="text-base lg:text-lg max-w-2xl"
            style={{ color: 'var(--text-secondary)' }}
          >
            From free signals to institutional-grade alpha. Every indicator is
            battle-tested on live markets.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className={`feature-card ${feature.span} group rounded-lg overflow-hidden transition-all duration-300 hover:-translate-y-1`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,240,255,0.3)';
                (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 60px rgba(0,0,0,0.5)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)';
                (e.currentTarget as HTMLElement).style.boxShadow = 'none';
              }}
            >
              <div className="p-6 lg:p-8">
                <span
                  className="inline-block font-mono text-[10px] uppercase tracking-[0.1em] px-2.5 py-1 rounded-full border mb-4"
                  style={{
                    color: feature.tagColor,
                    borderColor: feature.tagColor,
                  }}
                >
                  {feature.tag}
                </span>
                <h3
                  className="text-xl lg:text-2xl font-semibold mb-3 tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-sm lg:text-base mb-6"
                  style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}
                >
                  {feature.description}
                </p>
                <div className={`${feature.imgHeight} rounded overflow-hidden`}>
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Featured Card */}
        <div
          className="feature-card rounded-lg overflow-hidden transition-all duration-300 hover:-translate-y-1"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid rgba(0,240,255,0.15)',
            background: 'linear-gradient(135deg, rgba(0,240,255,0.03) 0%, var(--bg-surface) 50%)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,240,255,0.4)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,240,255,0.15)';
          }}
        >
          <div className="p-6 lg:p-8">
            <span
              className="inline-block font-mono text-[10px] uppercase tracking-[0.1em] px-2.5 py-1 rounded-full border mb-4"
              style={{
                color: featuredCard.tagColor,
                borderColor: featuredCard.tagColor,
              }}
            >
              {featuredCard.tag}
            </span>
            <h3
              className="text-xl lg:text-2xl font-semibold mb-3 tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {featuredCard.title}
            </h3>
            <p
              className="text-sm lg:text-base mb-6 max-w-3xl"
              style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}
            >
              {featuredCard.description}
            </p>
            <div className="flex flex-wrap gap-4 mb-6">
              <a
                href="#pricing"
                className="font-mono text-xs uppercase tracking-[0.08em] font-bold px-6 py-3 rounded-md transition-all duration-200 hover:glow-cyan"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: '#0a0a0a',
                }}
              >
                Upgrade to Pro
              </a>
              <a
                href="#"
                className="font-mono text-xs uppercase tracking-[0.08em] font-bold px-6 py-3 rounded-md border transition-all duration-200 hover:border-[#00f0ff] hover:text-[#00f0ff]"
                style={{
                  borderColor: 'rgba(255,255,255,0.2)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'transparent',
                }}
              >
                See Full Specs
              </a>
            </div>
            <div className="h-64 lg:h-80 rounded overflow-hidden">
              <img
                src={featuredCard.image}
                alt={featuredCard.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
