import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import ParticleGlobe from './ParticleGlobe';

const terminalLines = [
  '> SCANNING_UNIVERSE...',
  '> 8,247_EQUITIES_LOADED',
  '> SWING_GRADE: NVDA_92_A+',
  '> INVEST_GRADE: NVDA_89_A+',
  '> SIGNAL: SMART_MONEY+TAILWIND+CATALYST',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [terminalLine, setTerminalLine] = useState('');
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    return () => {};
  }, []);

  useEffect(() => {
    const currentLine = terminalLines[lineIndex];
    if (charIndex < currentLine.length) {
      const timeout = setTimeout(() => {
        setTerminalLine(currentLine.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 60 + Math.random() * 40);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setCharIndex(0);
        setTerminalLine('');
        setLineIndex((lineIndex + 1) % terminalLines.length);
      }, 2500);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, lineIndex]);

  useEffect(() => {
    const interval = setInterval(() => setShowCursor((v) => !v), 530);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll('.hero-anim');
    els?.forEach((el, i) => {
      const htmlEl = el as HTMLElement;
      setTimeout(() => {
        htmlEl.style.opacity = '1';
        htmlEl.style.transform = 'translateY(0)';
      }, 200 + i * 100);
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100dvh] w-full grid-bg flex items-center"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      <div className="w-full max-w-[1280px] mx-auto px-6 py-24 md:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-12 items-center min-h-[100dvh]">
          {/* Left column */}
          <div className="relative z-10 pt-20 lg:pt-0">
            <div
              className="hero-anim inline-flex items-center gap-2 px-3 py-1.5 rounded-full border mb-8 transition-all duration-700"
              style={{ borderColor: 'rgba(0,240,255,0.2)', opacity: 0, transform: 'translateY(20px)' }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse-dot"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
              <span
                className="font-mono text-xs uppercase tracking-[0.1em]"
                style={{ color: 'var(--accent-primary)' }}
              >
                // AI-POWERED SCANNER
              </span>
            </div>

            <h1
              className="hero-anim text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold tracking-tighter leading-none mb-6 transition-all duration-700"
              style={{ color: 'var(--text-primary)', opacity: 0, transform: 'translateY(20px)' }}
            >
              <span style={{ color: 'var(--accent-primary)', textShadow: '0 0 40px rgba(0,240,255,0.3)' }}>
                Find
              </span>{' '}
              high-probability setups before the market moves.
            </h1>

            <p
              className="hero-anim text-base lg:text-lg max-w-xl mb-10 transition-all duration-700"
              style={{ color: 'var(--text-secondary)', lineHeight: 1.6, opacity: 0, transform: 'translateY(20px)' }}
            >
              The Stacked Confluence Scanner grades every stock with a Swing Score
              (for traders) and an Invest Score (for long-term holds). Filter by
              market cap, institutional signals, and catalysts.
            </p>

            <div
              className="hero-anim flex flex-wrap gap-4 mb-12 transition-all duration-700"
              style={{ opacity: 0, transform: 'translateY(20px)' }}
            >
              <Link
                to="/dashboard"
                className="font-mono text-xs uppercase tracking-[0.08em] font-bold px-6 py-3.5 rounded-md transition-all duration-200 hover:glow-cyan"
                style={{ backgroundColor: 'var(--accent-primary)', color: '#0a0a0a' }}
              >
                Launch Scanner
              </Link>
              <a
                href="#features"
                className="font-mono text-xs uppercase tracking-[0.08em] font-bold px-6 py-3.5 rounded-md border transition-all duration-200 hover:border-[#00f0ff] hover:text-[#00f0ff]"
                style={{ borderColor: 'rgba(255,255,255,0.2)', color: 'var(--text-primary)', backgroundColor: 'transparent' }}
              >
                See Pro Tools
              </a>
            </div>

            <div
              className="hero-anim flex gap-10 flex-wrap transition-all duration-700"
              style={{ opacity: 0, transform: 'translateY(20px)' }}
            >
              {[
                { value: '8,247+', label: 'Stocks Scanned' },
                { value: '2 Grades', label: 'Swing + Invest' },
                { value: '7 Signals', label: 'Filter Criteria' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-xl lg:text-2xl font-bold font-mono" style={{ color: 'var(--accent-primary)' }}>
                    {stat.value}
                  </div>
                  <div className="font-mono text-xs uppercase tracking-[0.1em] mt-1" style={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div className="relative h-[400px] lg:h-[600px] hidden lg:block">
            <ParticleGlobe />
            <div
              className="absolute bottom-[15%] right-[5%] z-10 w-80 rounded-lg overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}
            >
              <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840]" />
                <span className="font-mono text-[10px] ml-2" style={{ color: 'var(--text-muted)' }}>tradetool_scanner.exe</span>
              </div>
              <div className="px-4 py-4 font-mono text-xs space-y-1" style={{ color: 'var(--accent-primary)' }}>
                <div>&gt; SCANNING_UNIVERSE...</div>
                <div>&gt; 8,247_EQUITIES_LOADED</div>
                <div>&gt; <span style={{ color: '#fff' }}>NVDA</span> SWING:92 <span style={{ color: '#00f0ff' }}>A+</span> INVEST:89 <span style={{ color: '#00f0ff' }}>A+</span></div>
                <div>&gt; <span style={{ color: '#fff' }}>META</span> SWING:54 <span style={{ color: '#ffbc00' }}>C</span> INVEST:89 <span style={{ color: '#00f0ff' }}>A+</span></div>
                <div>&gt; <span style={{ color: '#fff' }}>MSTR</span> SWING:71 <span style={{ color: '#7000ff' }}>B+</span> INVEST:74 <span style={{ color: '#7000ff' }}>B+</span></div>
                <div className="mt-2">
                  {terminalLine}
                  <span className="inline-block w-2 h-4 ml-0.5 align-middle" style={{ backgroundColor: showCursor ? 'var(--accent-primary)' : 'transparent' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
