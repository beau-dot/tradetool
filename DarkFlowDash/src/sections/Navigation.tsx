import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { Menu, X } from 'lucide-react';

const homeLinks = [
  { label: 'Indicators', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#testimonials' },
];

export default function Navigation() {
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const isHome = location.pathname === '/' || location.pathname === '/#/'; 
  const isHomeHash = location.hash === '' || location.hash === '#/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center transition-all duration-300"
        style={{
          backgroundColor: scrolled ? 'rgba(10,10,10,0.8)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent',
        }}
      >
        <div className="w-full max-w-[1280px] mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="font-mono text-sm font-bold tracking-[0.15em]">
            <span className="text-white">TRADE</span>
            <span style={{ color: 'var(--accent-primary)' }}>TOOL</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {isHome && homeLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 hover:text-[#00f0ff]"
                style={{ color: 'var(--text-muted)' }}
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/dashboard"
              className="font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 hover:text-[#00f0ff]"
              style={{ color: 'var(--text-muted)' }}
            >
              Scanner
            </Link>
            {isAuthenticated && (
              <Link
                to="/member"
                className="font-mono text-xs uppercase tracking-[0.08em] transition-colors duration-200 hover:text-[#00f0ff]"
                style={{ color: 'var(--text-muted)' }}
              >
                Members
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Desktop auth */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--text-muted)' }}>
                    {user?.name ?? user?.email}
                  </span>
                  <button
                    onClick={logout}
                    className="font-mono text-[10px] uppercase tracking-[0.08em] px-3 py-2 rounded-md transition-colors duration-200 hover:text-[#ff003c]"
                    style={{ color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="font-mono text-xs uppercase tracking-[0.08em] font-bold px-5 py-2.5 rounded-md transition-all duration-200 hover:glow-cyan"
                  style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}
                >
                  Get Started
                </Link>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-md transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{ color: 'var(--text-primary)' }}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      <div
        className="fixed inset-0 z-40 md:hidden transition-all duration-300"
        style={{
          opacity: mobileOpen ? 1 : 0,
          pointerEvents: mobileOpen ? 'auto' : 'none',
        }}
      >
        <div className="absolute inset-0 bg-black/60" onClick={closeMobile} />
        <div
          className="absolute right-0 top-0 bottom-0 w-72 p-6 pt-20 transition-transform duration-300"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderLeft: '1px solid rgba(255,255,255,0.08)',
            transform: mobileOpen ? 'translateX(0)' : 'translateX(100%)',
          }}
        >
          <div className="space-y-1">
            {isHome && homeLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={closeMobile}
                className="block font-mono text-xs uppercase tracking-[0.08em] py-3 px-3 rounded-md transition-colors hover:bg-[rgba(255,255,255,0.03)] hover:text-[#00f0ff]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/dashboard"
              onClick={closeMobile}
              className="block font-mono text-xs uppercase tracking-[0.08em] py-3 px-3 rounded-md transition-colors hover:bg-[rgba(255,255,255,0.03)] hover:text-[#00f0ff]"
              style={{ color: 'var(--text-secondary)' }}
            >
              Scanner
            </Link>
            {isAuthenticated && (
              <Link
                to="/member"
                onClick={closeMobile}
                className="block font-mono text-xs uppercase tracking-[0.08em] py-3 px-3 rounded-md transition-colors hover:bg-[rgba(255,255,255,0.03)] hover:text-[#00f0ff]"
                style={{ color: 'var(--text-secondary)' }}
              >
                Members
              </Link>
            )}
          </div>

          <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            {isAuthenticated ? (
              <>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] px-3 mb-3" style={{ color: 'var(--text-muted)' }}>
                  {user?.name ?? user?.email}
                </div>
                <button
                  onClick={() => { closeMobile(); logout(); }}
                  className="w-full text-left font-mono text-xs uppercase tracking-[0.08em] py-3 px-3 rounded-md transition-colors hover:text-[#ff003c]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMobile}
                className="block w-full text-center font-mono text-xs uppercase tracking-[0.08em] font-bold py-3 rounded-md"
                style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
