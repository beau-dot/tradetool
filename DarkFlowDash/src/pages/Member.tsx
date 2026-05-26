import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';
import {
  ArrowLeft,
  Crown,
  Zap,
  ExternalLink,
  CreditCard,
  Check,
  Lock,
  Loader2,
} from 'lucide-react';

const tierConfig: Record<string, { label: string; color: string; desc: string }> = {
  paper: { label: 'PAPER', color: 'var(--text-muted)', desc: 'Free tier' },
  scalper: { label: 'SCALPER', color: 'var(--accent-primary)', desc: '$49/mo' },
  whale: { label: 'WHALE', color: 'var(--accent-secondary)', desc: '$149/mo' },
};

export default function Member() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const { data: myIndicators, isLoading: indLoading } = trpc.indicators.myIndicators.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: subscription } = trpc.stripe.mySubscription.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const portalMut = trpc.stripe.createPortal.useMutation({
    onSuccess: (data) => {
      if (data.url) window.location.href = data.url;
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center" style={{ backgroundColor: 'var(--bg-base)' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--accent-primary)' }} />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const tier = subscription?.tier ?? 'paper';
  const tierInfo = tierConfig[tier] ?? tierConfig.paper;
  const allIndicators = trpc.indicators.list.useQuery().data ?? [];

  return (
    <div className="min-h-[100dvh]" style={{ backgroundColor: 'var(--bg-base)' }}>
      {/* Top bar */}
      <div
        className="sticky top-0 z-40 h-16 flex items-center"
        style={{ backgroundColor: 'rgba(10,10,10,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="w-full max-w-[1280px] mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors hover:text-[#00f0ff]" style={{ color: 'var(--text-muted)' }}>
              <ArrowLeft size={14} /> Home
            </Link>
            <div className="w-px h-4" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
            <span className="font-mono text-sm font-bold tracking-[0.15em]">
              <span className="text-white">TRADE</span><span style={{ color: 'var(--accent-primary)' }}>TOOL</span>
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] px-2 py-0.5 rounded" style={{ color: 'var(--accent-primary)', border: '1px solid rgba(0,240,255,0.2)' }}>
            Members
          </span>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-[0.1em] block mb-2" style={{ color: 'var(--accent-primary)' }}>
            // MEMBER AREA
          </span>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tighter mb-1" style={{ color: 'var(--text-primary)' }}>
            Welcome back{user?.name ? `, ${user.name}` : ''}.
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Manage your subscription and access your indicators.
          </p>
        </div>

        {/* Subscription Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div
            className="lg:col-span-2 rounded-lg p-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: `1px solid ${tier === 'whale' ? 'rgba(112,0,255,0.3)' : tier === 'scalper' ? 'rgba(0,240,255,0.2)' : 'rgba(255,255,255,0.06)'}`,
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Crown size={18} style={{ color: tierInfo.color }} />
                <span className="font-mono text-xs uppercase tracking-[0.1em]" style={{ color: tierInfo.color }}>
                  {tierInfo.label}
                </span>
              </div>
              <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {tierInfo.desc}
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-bold tracking-tighter" style={{ color: 'var(--text-primary)' }}>
                {tier === 'paper' ? '$0' : tier === 'scalper' ? '$49' : '$149'}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>
                {tier === 'paper' ? 'FOREVER' : 'PER MONTH'}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {tier !== 'paper' ? (
                <>
                  <button
                    onClick={() => portalMut.mutate({ returnUrl: window.location.href })}
                    disabled={portalMut.isPending}
                    className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] font-bold px-4 py-2.5 rounded-md transition-all duration-200 disabled:opacity-50"
                    style={{ backgroundColor: 'var(--bg-surface-hover)', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <CreditCard size={12} />
                    {portalMut.isPending ? '...' : 'Manage Billing'}
                  </button>
                  <Link
                    to="/#pricing"
                    className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] font-bold px-4 py-2.5 rounded-md transition-all duration-200"
                    style={{ color: 'var(--accent-primary)', border: '1px solid rgba(0,240,255,0.2)' }}
                  >
                    <Zap size={12} />
                    Upgrade
                  </Link>
                </>
              ) : (
                <Link
                  to="/#pricing"
                  className="font-mono text-[10px] uppercase tracking-[0.08em] font-bold px-4 py-2.5 rounded-md transition-all duration-200 hover:glow-cyan"
                  style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}
                >
                  Upgrade to Pro
                </Link>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div
            className="rounded-lg p-6"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--text-muted)' }}>
              Your Access
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Indicators</span>
                <span className="font-mono text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {myIndicators?.length ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Available</span>
                <span className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
                  {allIndicators.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Status</span>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(40,200,64,0.1)', color: '#28c840' }}>
                  {subscription?.status ?? 'active'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Indicators Grid */}
        <div className="mb-4">
          <span className="font-mono text-xs uppercase tracking-[0.1em] block mb-6" style={{ color: 'var(--text-muted)' }}>
            // YOUR INDICATORS
          </span>
        </div>

        {indLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin" size={24} style={{ color: 'var(--accent-primary)' }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allIndicators.map((ind) => {
              const hasAccess = myIndicators?.some((mi) => mi.id === ind.id) ?? false;
              return (
                <div
                  key={ind.id}
                  className="rounded-lg p-5 transition-all duration-200"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: hasAccess ? '1px solid rgba(0,240,255,0.15)' : '1px solid rgba(255,255,255,0.06)',
                    opacity: hasAccess ? 1 : 0.5,
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-[9px] uppercase tracking-[0.08em] px-2 py-0.5 rounded-full"
                        style={{
                          color: tierConfig[ind.tier]?.color ?? 'var(--text-muted)',
                          border: `1px solid ${tierConfig[ind.tier]?.color ?? 'var(--text-muted)'}30`,
                        }}
                      >
                        {ind.tier}
                      </span>
                      {hasAccess && (
                        <span className="flex items-center gap-1 font-mono text-[9px]" style={{ color: 'var(--accent-primary)' }}>
                          <Check size={10} /> Unlocked
                        </span>
                      )}
                    </div>
                    {!hasAccess && <Lock size={14} style={{ color: 'var(--text-muted)' }} />}
                  </div>

                  <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                    {ind.name}
                  </h3>
                  <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {ind.description}
                  </p>

                  {hasAccess ? (
                    <a
                      href={ind.tradingviewUrl?.replace('PLACEHOLDER', 'YOUR_SCRIPT_ID') ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] font-bold px-4 py-2 rounded-md transition-all duration-200 hover:glow-cyan"
                      style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}
                    >
                      <ExternalLink size={12} />
                      Open in TradingView
                    </a>
                  ) : (
                    <Link
                      to="/#pricing"
                      className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] px-4 py-2 rounded-md transition-all duration-200"
                      style={{ color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <Lock size={12} />
                      Upgrade to unlock
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
