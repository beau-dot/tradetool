import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function CTABanner() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.cta-content', {
        opacity: 0,
        scale: 0.95,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.cta-content', start: 'top 85%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full py-24 lg:py-32"
      style={{
        backgroundColor: 'var(--bg-base)',
        backgroundImage:
          'radial-gradient(ellipse at center, rgba(0,240,255,0.03) 0%, transparent 70%)',
      }}
    >
      <div className="cta-content max-w-[1280px] mx-auto px-6 text-center">
        <h2
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter mb-4"
          style={{ color: 'var(--text-primary)' }}
        >
          Ready to stop guessing?
        </h2>
        <p
          className="text-base lg:text-lg mb-10 max-w-xl mx-auto"
          style={{ color: 'var(--text-secondary)' }}
        >
          Join 12,000+ traders who execute with confidence.
        </p>
        <a
          href="#pricing"
          className="inline-block font-mono text-sm uppercase tracking-[0.08em] font-bold px-10 py-4 rounded-md transition-all duration-200 hover:glow-cyan"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: '#0a0a0a',
          }}
        >
          Start Trading Smarter
        </a>
      </div>
    </section>
  );
}
