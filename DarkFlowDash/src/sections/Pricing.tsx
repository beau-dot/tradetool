import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';

gsap.registerPlugin(ScrollTrigger);

const tiers = [
  {
    name: 'PAPER',
    price: '$0',
    period: 'FOREVER',
    tagColor: 'var(--text-muted)',
    features: [
      'Volume Profile Pro',
      'Liquidity Swings',
      'Basic support',
      'Community access',
    ],
    cta: 'Get Started Free',
    ctaStyle: 'ghost' as const,
    borderColor: 'rgba(255,255,255,0.08)',
    glow: false,
    tier: 'paper' as const,
  },
  {
    name: 'SCALPER',
    price: '$49',
    period: 'PER MONTH',
    badge: 'MOST POPULAR',
    tagColor: 'var(--accent-primary)',
    features: [
      'Everything in Paper',
      'Market Cipher',
      'Smart Money Concepts',
      'Priority support',
      'Discord access',
    ],
    cta: 'Start Scaling',
    ctaStyle: 'primary' as const,
    borderColor: 'rgba(0,240,255,0.3)',
    glow: true,
    tier: 'scalper' as const,
  },
  {
    name: 'WHALE',
    price: '$149',
    period: 'PER MONTH',
    tagColor: 'var(--accent-secondary)',
    features: [
      'Everything in Scalper',
      'TradeTool Suite',
      'API access',
      'Private alpha channel',
      '1-on-1 strategy calls',
      'White-glove onboarding',
    ],
    cta: 'Go Institutional',
    ctaStyle: 'purple' as const,
    borderColor: 'rgba(112,0,255,0.3)',
    glow: false,
    tier: 'whale' as const,
  },
];

export default function Pricing() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [checkingOut, setCheckingOut] = useState<string | null>(null);

  const checkoutMut = trpc.stripe.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.url) window.location.href = data.url;
    },
    onError: () => setCheckingOut(null),
  });

  useEffect(() => {
    const section = sectionRef.current;
    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    if (!section || cards.length === 0) return;

    cards.forEach((card, i) => {
      gsap.set(card, { position: 'absolute', top: 0, left: 0, width: '100%', zIndex: i + 1 });
    });

    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top', end: '+=300%', scrub: 1, pin: true, anticipatePin: 1 },
    });

    cards.forEach((card, i) => {
      if (i === 0) {
        tl.fromTo(card, { y: 0, scale: 1, rotateZ: 0, opacity: 1 }, { y: 0, scale: 1, rotateZ: 0, opacity: 1 }, 0);
      } else {
        tl.from(card, { y: window.innerHeight * 0.8, scale: 0.7, rotateZ: 8, opacity: 0, duration: 1, ease: 'power2.out' }, (i - 1) * 0.3);
      }
    });

    return () => { tl.kill(); };
  }, []);

  const handleCheckout = (tier: 'scalper' | 'whale') => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setCheckingOut(tier);
    const origin = window.location.origin;
    checkoutMut.mutate({
      tier,
      successUrl: `${origin}/member?paid=1`,
      cancelUrl: `${origin}/#pricing`,
    });
  };

  return (
    <div ref={sectionRef} id="pricing" style={{ backgroundColor: 'var(--bg-base)' }}>
      <div className="max-w-[1280px] mx-auto px-6 min-h-[100dvh] flex flex-col lg:flex-row gap-16 py-24 lg:py-0 lg:items-center">
        <div className="lg:w-[40%] lg:sticky lg:top-[120px] lg:self-start">
          <span className="font-mono text-xs uppercase tracking-[0.1em] block mb-4" style={{ color: 'var(--accent-primary)' }}>
            // PRICING
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter mb-4" style={{ color: 'var(--text-primary)' }}>
            Choose your execution tier.
          </h2>
          <p className="text-base lg:text-lg mb-6" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Start free. Upgrade when you're ready to scale. No hidden fees, no lock-in.
          </p>
          <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            ◆ 30-day money-back guarantee
          </p>
        </div>

        <div className="lg:w-[60%] relative" style={{ perspective: '1000px', minHeight: '420px' }}>
          {tiers.map((tier, i) => (
            <div
              key={tier.name}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="rounded-lg p-8 lg:p-10"
              style={{ backgroundColor: 'var(--bg-surface)', border: `1px solid ${tier.borderColor}`, boxShadow: tier.glow ? '0 0 40px rgba(0,240,255,0.1)' : 'none', willChange: 'transform' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.1em]" style={{ color: tier.tagColor }}>
                  {tier.name}
                </span>
                {tier.badge && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}>
                    {tier.badge}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl lg:text-5xl font-bold tracking-tighter" style={{ color: 'var(--text-primary)' }}>
                  {tier.price}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>
                  {tier.period}
                </span>
              </div>

              <div className="w-full h-px mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} />

              <ul className="space-y-3 mb-8">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <Check size={16} style={{ color: 'var(--accent-primary)' }} strokeWidth={2.5} />
                    {feature}
                  </li>
                ))}
              </ul>

              {tier.tier === 'paper' ? (
                <Link
                  to={isAuthenticated ? '/member' : '/login'}
                  className="block w-full text-center font-mono text-xs uppercase tracking-[0.08em] font-bold py-3.5 rounded-md transition-all duration-200 border"
                  style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'var(--text-primary)', backgroundColor: 'transparent' }}
                >
                  {isAuthenticated ? 'Access Indicators' : 'Get Started Free'}
                </Link>
              ) : (
                <button
                  onClick={() => handleCheckout(tier.tier as 'scalper' | 'whale')}
                  disabled={checkingOut === tier.tier}
                  className="w-full font-mono text-xs uppercase tracking-[0.08em] font-bold py-3.5 rounded-md transition-all duration-200 disabled:opacity-50 cursor-pointer"
                  style={
                    tier.ctaStyle === 'primary'
                      ? { backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }
                      : tier.ctaStyle === 'purple'
                      ? { backgroundColor: 'var(--accent-secondary)', color: '#fff' }
                      : { border: '1px solid rgba(255,255,255,0.2)', color: 'var(--text-primary)', backgroundColor: 'transparent' }
                  }
                >
                  {checkingOut === tier.tier ? (
                    <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Processing...</span>
                  ) : (
                    !isAuthenticated ? 'Sign In to Subscribe' : tier.cta
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
