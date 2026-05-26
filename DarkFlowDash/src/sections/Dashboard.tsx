import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft, TrendingUp, Eye, Zap, Wind, CalendarClock,
  AlertTriangle, BarChart3, Magnet, Activity, Filter,
  ChevronUp, ChevronDown, Info, Bookmark, BookmarkCheck,
  X,
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────────────────
type MarketCap = 'large' | 'mid' | 'small';
type SignalKey = 'smartMoney' | 'urgency' | 'tailwind' | 'catalyst' | 'shortTrap' | 'volumeShelf' | 'gammaMagnet';

interface StockData {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  marketCap: MarketCap;
  marketCapValue: number;
  smartMoney: boolean;
  urgency: boolean;
  tailwind: boolean;
  catalyst: boolean;
  shortTrap: boolean;
  volumeShelf: boolean;
  gammaMagnet: boolean;
  swingScore: number;
  investScore: number;
}

// ─── Score Weights ──────────────────────────────────────────────────────────
const SWING_WEIGHTS: Record<SignalKey, number> = {
  smartMoney: 20, urgency: 30, tailwind: 5, catalyst: 25,
  shortTrap: 10, volumeShelf: 15, gammaMagnet: 15,
};
const INVEST_WEIGHTS: Record<SignalKey, number> = {
  smartMoney: 25, urgency: 0, tailwind: 30, catalyst: 15,
  shortTrap: 10, volumeShelf: 10, gammaMagnet: 5,
};
const SWING_TOTAL = Object.values(SWING_WEIGHTS).reduce((a, b) => a + b, 0);
const INVEST_TOTAL = Object.values(INVEST_WEIGHTS).reduce((a, b) => a + b, 0);

function calcSwing(s: Pick<StockData, SignalKey>) {
  let score = 0;
  (Object.keys(SWING_WEIGHTS) as SignalKey[]).forEach((k) => { if (s[k]) score += SWING_WEIGHTS[k]; });
  return Math.round((score / SWING_TOTAL) * 100);
}
function calcInvest(s: Pick<StockData, SignalKey>) {
  let score = 0;
  (Object.keys(INVEST_WEIGHTS) as SignalKey[]).forEach((k) => { if (s[k]) score += INVEST_WEIGHTS[k]; });
  return Math.round((score / INVEST_TOTAL) * 100);
}

// ─── Mock Data ──────────────────────────────────────────────────────────────
const STOCKS: Omit<StockData, 'swingScore' | 'investScore'>[] = [
  { ticker: 'NVDA', name: 'NVIDIA Corp', sector: 'Technology', price: 892.15, change: 3.42, marketCap: 'large', marketCapValue: 2200, smartMoney: true, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: true },
  { ticker: 'TSLA', name: 'Tesla Inc', sector: 'Consumer Cyclical', price: 248.42, change: 2.18, marketCap: 'large', marketCapValue: 790, smartMoney: true, urgency: true, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: true, gammaMagnet: false },
  { ticker: 'AMD', name: 'Advanced Micro Devices', sector: 'Technology', price: 184.65, change: 4.12, marketCap: 'large', marketCapValue: 298, smartMoney: true, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: true },
  { ticker: 'META', name: 'Meta Platforms', sector: 'Communication', price: 498.73, change: 1.85, marketCap: 'large', marketCapValue: 1270, smartMoney: true, urgency: false, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: false },
  { ticker: 'AMZN', name: 'Amazon.com', sector: 'Consumer Cyclical', price: 178.92, change: 0.92, marketCap: 'large', marketCapValue: 1860, smartMoney: true, urgency: true, tailwind: false, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: true },
  { ticker: 'CRM', name: 'Salesforce Inc', sector: 'Technology', price: 286.43, change: -1.24, marketCap: 'large', marketCapValue: 278, smartMoney: true, urgency: true, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'NFLX', name: 'Netflix Inc', sector: 'Communication', price: 612.88, change: 2.56, marketCap: 'large', marketCapValue: 265, smartMoney: false, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: true },
  { ticker: 'PLTR', name: 'Palantir Technologies', sector: 'Technology', price: 24.18, change: 5.42, marketCap: 'large', marketCapValue: 52, smartMoney: true, urgency: true, tailwind: false, catalyst: true, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'COIN', name: 'Coinbase Global', sector: 'Financial', price: 198.74, change: 6.18, marketCap: 'mid', marketCapValue: 49, smartMoney: true, urgency: true, tailwind: true, catalyst: false, shortTrap: false, volumeShelf: true, gammaMagnet: false },
  { ticker: 'ARKK', name: 'ARK Innovation ETF', sector: 'ETF', price: 48.92, change: 2.34, marketCap: 'mid', marketCapValue: 9, smartMoney: false, urgency: true, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: true },
  { ticker: 'SMCI', name: 'Super Micro Computer', sector: 'Technology', price: 845.32, change: 7.84, marketCap: 'large', marketCapValue: 47, smartMoney: true, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: true },
  { ticker: 'AVGO', name: 'Broadcom Inc', sector: 'Technology', price: 1324.18, change: 1.42, marketCap: 'large', marketCapValue: 615, smartMoney: true, urgency: false, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: false },
  { ticker: 'UBER', name: 'Uber Technologies', sector: 'Technology', price: 76.42, change: 1.88, marketCap: 'large', marketCapValue: 158, smartMoney: true, urgency: true, tailwind: false, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: true },
  { ticker: 'SHOP', name: 'Shopify Inc', sector: 'Technology', price: 74.18, change: 3.12, marketCap: 'large', marketCapValue: 95, smartMoney: false, urgency: true, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: true, gammaMagnet: false },
  { ticker: 'SQ', name: 'Block Inc', sector: 'Technology', price: 82.56, change: -0.42, marketCap: 'large', marketCapValue: 51, smartMoney: true, urgency: false, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: false },
  { ticker: 'ROKU', name: 'Roku Inc', sector: 'Communication', price: 64.92, change: 4.56, marketCap: 'mid', marketCapValue: 9.5, smartMoney: true, urgency: true, tailwind: false, catalyst: true, shortTrap: true, volumeShelf: false, gammaMagnet: true },
  { ticker: 'SNOW', name: 'Snowflake Inc', sector: 'Technology', price: 148.32, change: -2.18, marketCap: 'large', marketCapValue: 49, smartMoney: false, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: false },
  { ticker: 'DKNG', name: 'DraftKings Inc', sector: 'Consumer Cyclical', price: 42.18, change: 3.84, marketCap: 'mid', marketCapValue: 19, smartMoney: true, urgency: false, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'SOFI', name: 'SoFi Technologies', sector: 'Financial', price: 7.42, change: 5.12, marketCap: 'mid', marketCapValue: 7.2, smartMoney: true, urgency: true, tailwind: false, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: false },
  { ticker: 'LCID', name: 'Lucid Group', sector: 'Consumer Cyclical', price: 2.84, change: -1.24, marketCap: 'mid', marketCapValue: 6.5, smartMoney: true, urgency: false, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: true, gammaMagnet: false },
  { ticker: 'INTC', name: 'Intel Corp', sector: 'Technology', price: 31.92, change: 0.68, marketCap: 'large', marketCapValue: 137, smartMoney: true, urgency: false, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: true },
  { ticker: 'AAL', name: 'American Airlines', sector: 'Industrials', price: 14.18, change: 2.42, marketCap: 'mid', marketCapValue: 9.3, smartMoney: false, urgency: true, tailwind: true, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'RIVN', name: 'Rivian Automotive', sector: 'Consumer Cyclical', price: 10.56, change: 4.18, marketCap: 'mid', marketCapValue: 10.6, smartMoney: true, urgency: true, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: true, gammaMagnet: false },
  { ticker: 'HOOD', name: 'Robinhood Markets', sector: 'Financial', price: 18.92, change: 3.28, marketCap: 'mid', marketCapValue: 16.5, smartMoney: true, urgency: true, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: false, gammaMagnet: false },
  { ticker: 'MSTR', name: 'MicroStrategy', sector: 'Technology', price: 1248.56, change: 8.42, marketCap: 'mid', marketCapValue: 24, smartMoney: true, urgency: true, tailwind: true, catalyst: false, shortTrap: false, volumeShelf: true, gammaMagnet: true },
  { ticker: 'AI', name: 'C3.ai Inc', sector: 'Technology', price: 28.42, change: 6.18, marketCap: 'small', marketCapValue: 3.5, smartMoney: true, urgency: true, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'SPCE', name: 'Virgin Galactic', sector: 'Industrials', price: 0.92, change: -3.42, marketCap: 'small', marketCapValue: 0.4, smartMoney: false, urgency: false, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
  { ticker: 'FSLR', name: 'First Solar Inc', sector: 'Energy', price: 218.42, change: 2.84, marketCap: 'large', marketCapValue: 23, smartMoney: true, urgency: false, tailwind: true, catalyst: true, shortTrap: false, volumeShelf: true, gammaMagnet: false },
  { ticker: 'ENPH', name: 'Enphase Energy', sector: 'Energy', price: 124.18, change: 1.56, marketCap: 'mid', marketCapValue: 16, smartMoney: false, urgency: true, tailwind: true, catalyst: false, shortTrap: false, volumeShelf: false, gammaMagnet: true },
  { ticker: 'MARA', name: 'Marathon Digital', sector: 'Technology', price: 18.42, change: 7.84, marketCap: 'mid', marketCapValue: 4.8, smartMoney: true, urgency: true, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: true, gammaMagnet: false },
  { ticker: 'RIOT', name: 'Riot Platforms', sector: 'Technology', price: 10.88, change: 6.42, marketCap: 'mid', marketCapValue: 2.9, smartMoney: true, urgency: false, tailwind: false, catalyst: false, shortTrap: true, volumeShelf: false, gammaMagnet: false },
];

const STOCK_DATA: StockData[] = STOCKS.map((s) => ({
  ...s,
  swingScore: calcSwing(s),
  investScore: calcInvest(s),
}));

// ─── Filter Config ──────────────────────────────────────────────────────────
interface FilterInfo {
  key: SignalKey;
  label: string;
  icon: React.ReactNode;
  color: string;
  swingPts: number;
  investPts: number;
  phase2?: boolean;
  description: string;
  insight: string;
  limitation: string;
}

const FILTER_CONFIG: FilterInfo[] = [
  { key: 'smartMoney', label: 'Smart Money', icon: <Eye size={16} />, color: '#00f0ff', swingPts: 20, investPts: 25, phase2: false, description: 'Dark Pool block trades >5x avg volume', insight: 'Institutions hide large orders in dark pools to avoid moving the market. When you see a big block print, someone with deep pockets is accumulating or distributing.', limitation: 'Could be a hedge, not a directional bet. Combine with other signals.' },
  { key: 'urgency', label: 'Urgency', icon: <Zap size={16} />, color: '#ff003c', swingPts: 30, investPts: 0, phase2: false, description: 'Options Intermarket Sweep Orders detected', insight: 'ISOs indicate a trader is so eager to get filled they don\'t care about price improvement. That\'s conviction.', limitation: 'Could be a spread leg. Check if it\'s a buy or sell sweep.' },
  { key: 'tailwind', label: 'Tailwind', icon: <Wind size={16} />, color: '#00f0ff', swingPts: 5, investPts: 30, phase2: false, description: 'Sector relative strength >48h momentum', insight: 'A rising tide lifts all boats. Trading with sector momentum increases win rate significantly.', limitation: 'Can lag. A stock can break down before the sector does.' },
  { key: 'catalyst', label: 'Catalyst', icon: <CalendarClock size={16} />, color: '#7000ff', swingPts: 25, investPts: 15, phase2: false, description: 'Earnings or major event within 14 days', insight: 'Catalysts create volatility. Volatility = opportunity. The run-up into the event often trends.', limitation: 'If the catalyst is already priced in, you get a "sell the news" move.' },
  { key: 'shortTrap', label: 'Short Trap', icon: <AlertTriangle size={16} />, color: '#ff003c', swingPts: 10, investPts: 10, phase2: true, description: 'Short interest >15% of float', insight: 'High short interest means shorts will be forced to cover if price rises — a self-reinforcing buying loop.', limitation: 'High short interest exists for a reason. The shorts might be right.' },
  { key: 'volumeShelf', label: 'Volume Shelf', icon: <BarChart3 size={16} />, color: '#00f0ff', swingPts: 15, investPts: 10, phase2: true, description: 'Breaking above high-volume VPVR node', insight: 'Volume shelves act as S/R. Breaking above one means you\'ve cleared a major supply zone.', limitation: 'False breakouts happen. Wait for a close above the shelf.' },
  { key: 'gammaMagnet', label: 'Gamma Magnet', icon: <Magnet size={16} />, color: '#7000ff', swingPts: 15, investPts: 5, phase2: true, description: 'Price near largest OI strike', insight: 'Market makers hedge at these strikes, creating a magnetic pull. Price gravitates toward or gets repelled.', limitation: 'Gamma effects decay as options approach expiration.' },
];

// ─── Presets ────────────────────────────────────────────────────────────────
interface Preset {
  name: string;
  filters: SignalKey[];
  description: string;
}

const DEFAULT_PRESETS: Preset[] = [
  { name: 'Momentum Play', filters: ['smartMoney', 'urgency', 'tailwind'], description: 'Follow institutional money into trending sectors' },
  { name: 'Earnings Catalyst', filters: ['catalyst', 'tailwind', 'smartMoney'], description: 'Position before earnings with sector tailwind' },
  { name: 'Short Squeeze', filters: ['shortTrap', 'urgency', 'tailwind'], description: 'Heavily shorted + buying pressure = squeeze potential' },
  { name: 'Breakout Setup', filters: ['volumeShelf', 'smartMoney', 'tailwind'], description: 'Clearing supply zones with institutional backing' },
  { name: 'Gamma Pin', filters: ['gammaMagnet', 'urgency', 'catalyst'], description: 'Options-driven moves toward max pain' },
  { name: 'All Signals', filters: ['smartMoney', 'urgency', 'tailwind', 'catalyst', 'shortTrap', 'volumeShelf', 'gammaMagnet'], description: 'The unicorns — hitting every criteria' },
];

// ─── Helpers ────────────────────────────────────────────────────────────────
function scoreColor(score: number): string {
  if (score >= 80) return '#00f0ff';
  if (score >= 60) return '#7000ff';
  if (score >= 40) return '#ffbc00';
  return '#ff003c';
}
function scoreLabel(score: number): string {
  if (score >= 80) return 'A+';
  if (score >= 60) return 'B+';
  if (score >= 40) return 'C';
  return 'D';
}
const capLabel = (c: MarketCap) => c === 'large' ? 'Large' : c === 'mid' ? 'Mid' : 'Small';
const capBg = (c: MarketCap) => c === 'large' ? 'rgba(0,240,255,0.08)' : c === 'mid' ? 'rgba(112,0,255,0.08)' : 'rgba(255,0,60,0.08)';
const capColor = (c: MarketCap) => c === 'large' ? '#00f0ff' : c === 'mid' ? '#7000ff' : '#ff003c';

// ─── Component ──────────────────────────────────────────────────────────────
export default function Dashboard() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [filters, setFilters] = useState<Record<string, boolean>>({
    smartMoney: false, urgency: false, tailwind: false, catalyst: false,
    shortTrap: false, volumeShelf: false, gammaMagnet: false,
  });
  const [capFilters, setCapFilters] = useState<Record<MarketCap, boolean>>({ large: true, mid: true, small: true });
  const [sortField, setSortField] = useState<'swingScore' | 'investScore' | 'ticker' | 'price' | 'change'>('swingScore');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [showInsight, setShowInsight] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => {
      const els = pageRef.current?.querySelectorAll('.dash-anim');
      els?.forEach((el, i) => {
        (el as HTMLElement).style.opacity = '1';
        (el as HTMLElement).style.transform = 'translateY(0)';
        (el as HTMLElement).style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`;
      });
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const toggleFilter = useCallback((key: string) => {
    setFilters((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const applyPreset = useCallback((preset: Preset) => {
    const newFilters: Record<string, boolean> = { smartMoney: false, urgency: false, tailwind: false, catalyst: false, shortTrap: false, volumeShelf: false, gammaMagnet: false };
    preset.filters.forEach((f) => { newFilters[f] = true; });
    setFilters(newFilters);
  }, []);

  const resetAll = useCallback(() => {
    setFilters({ smartMoney: false, urgency: false, tailwind: false, catalyst: false, shortTrap: false, volumeShelf: false, gammaMagnet: false });
    setCapFilters({ large: true, mid: true, small: true });
  }, []);

  const handleSort = useCallback((field: typeof sortField) => {
    if (field === sortField) setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));
    else { setSortField(field); setSortDir('desc'); }
  }, [sortField]);

  const filtered = useMemo(() => {
    const activeSignalKeys = Object.entries(filters).filter(([, v]) => v).map(([k]) => k as SignalKey);
    const activeCaps = (Object.entries(capFilters).filter(([, v]) => v).map(([k]) => k) as MarketCap[]);

    let result = STOCK_DATA.filter((s) => {
      if (!activeCaps.includes(s.marketCap)) return false;
      if (activeSignalKeys.length > 0 && !activeSignalKeys.every((k) => s[k])) return false;
      return true;
    });

    result = [...result].sort((a, b) => {
      const aVal = a[sortField]; const bVal = b[sortField];
      const cmp = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return result;
  }, [filters, capFilters, sortField, sortDir]);

  const activeCount = Object.values(filters).filter(Boolean).length;
  const avgSwing = filtered.length ? Math.round(filtered.reduce((s, d) => s + d.swingScore, 0) / filtered.length) : 0;
  const avgInvest = filtered.length ? Math.round(filtered.reduce((s, d) => s + d.investScore, 0) / filtered.length) : 0;

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) return <ChevronUp size={12} style={{ color: 'var(--text-muted)', opacity: 0.3 }} />;
    return sortDir === 'desc' ? <ChevronDown size={12} style={{ color: 'var(--accent-primary)' }} /> : <ChevronUp size={12} style={{ color: 'var(--accent-primary)' }} />;
  };

  return (
    <div ref={pageRef} className="min-h-[100dvh]" style={{ backgroundColor: 'var(--bg-base)' }}>
      {/* Top bar */}
      <div className="sticky top-0 z-40 h-14 flex items-center" style={{ backgroundColor: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="w-full max-w-[1400px] mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] transition-colors hover:text-[#00f0ff]" style={{ color: 'var(--text-muted)' }}>
              <ArrowLeft size={14} /> Back
            </Link>
            <div className="w-px h-4" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
            <span className="font-mono text-sm font-bold tracking-[0.15em]"><span className="text-white">TRADE</span><span style={{ color: 'var(--accent-primary)' }}>TOOL</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>◆ LIVE FEED</span>
            <span className="w-2 h-2 rounded-full animate-pulse-dot" style={{ backgroundColor: '#28c840' }} />
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {/* Header */}
        <div className="dash-anim mb-6" style={{ opacity: 0, transform: 'translateY(20px)' }}>
          <span className="font-mono text-xs uppercase tracking-[0.1em] block mb-1" style={{ color: 'var(--accent-primary)' }}>// STACKED CONFLUENCE ENGINE</span>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tighter mb-1" style={{ color: 'var(--text-primary)' }}>Trade Setup Scanner</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Filter by signals + market cap. Every stock gets a Swing Grade <em>and</em> an Invest Grade.</p>
        </div>

        {/* Funnel Metrics */}
        <div className="dash-anim grid grid-cols-2 md:grid-cols-4 gap-3 mb-5" style={{ opacity: 0, transform: 'translateY(20px)' }}>
          {[
            { label: 'Total Universe', value: '8,247', sub: 'Equities scanned' },
            { label: 'Active Filters', value: String(activeCount), sub: 'Criteria stacked' },
            { label: 'High Conviction', value: String(filtered.length), sub: 'Passing all criteria' },
            { label: 'Avg Swing / Invest', value: `${avgSwing} / ${avgInvest}`, sub: `Grades: ${scoreLabel(avgSwing)} / ${scoreLabel(avgInvest)}` },
          ].map((m) => (
            <div key={m.label} className="rounded-lg p-4" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="font-mono text-[9px] uppercase tracking-[0.1em] mb-1.5" style={{ color: 'var(--text-muted)' }}>{m.label}</div>
              <div className="text-2xl font-bold tracking-tighter" style={{ color: 'var(--text-primary)' }}>{m.value}</div>
              <div className="font-mono text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Market Cap Filters */}
        <div className="dash-anim rounded-lg p-4 mb-4" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid rgba(255,255,255,0.06)', opacity: 0, transform: 'translateY(20px)' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>Market Cap (Risk Filter)</span>
            {(activeCount > 0 || !capFilters.large || !capFilters.mid || !capFilters.small) && (
              <button onClick={resetAll} className="font-mono text-[9px] uppercase tracking-[0.1em] px-2 py-1 rounded transition-colors" style={{ color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.1)' }}>Reset All</button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {([
              { cap: 'large' as MarketCap, label: 'Large Cap', sub: '>$10B', risk: 'Low Risk', desc: 'Slow & steady. 3-8% moves. High liquidity.' },
              { cap: 'mid' as MarketCap, label: 'Mid Cap', sub: '$2B - $10B', risk: 'Moderate', desc: 'Growth plays. 8-15% moves. Decent liquidity.' },
              { cap: 'small' as MarketCap, label: 'Small Cap', sub: '<$2B', risk: 'High Risk', desc: 'Explosive potential. 15-50%+ moves. Wide spreads.' },
            ]).map(({ cap, label, sub, risk, desc }) => {
              const isOn = capFilters[cap];
              return (
                <button key={cap} onClick={() => setCapFilters((p) => ({ ...p, [cap]: !p[cap] }))} className="relative text-left p-3 rounded-lg transition-all duration-200" style={{ backgroundColor: isOn ? `${capColor(cap)}12` : 'rgba(255,255,255,0.02)', border: isOn ? `1px solid ${capColor(cap)}35` : '1px solid rgba(255,255,255,0.06)' }} title={desc}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] font-bold" style={{ color: isOn ? capColor(cap) : 'var(--text-muted)' }}>{label}</span>
                    <div className="w-1.5 h-1.5 rounded-full transition-all" style={{ backgroundColor: isOn ? capColor(cap) : 'transparent', boxShadow: isOn ? `0 0 6px ${capColor(cap)}` : 'none' }} />
                  </div>
                  <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{sub}</div>
                  <div className="font-mono text-[9px] mt-0.5" style={{ color: isOn ? capColor(cap) : 'var(--text-muted)' }}>{risk}</div>
                </button>
              );
            })}
          </div>

          {/* Signal Filters */}
          <div className="flex items-center gap-2 mb-3">
            <Filter size={12} style={{ color: 'var(--accent-primary)' }} />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-primary)' }}>Signal Filters (AND Logic)</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
            {FILTER_CONFIG.map((f) => {
              const isOn = filters[f.key];
              return (
                <button key={f.key} onClick={() => toggleFilter(f.key)} onMouseEnter={() => setShowInsight(f.key)} onMouseLeave={() => setShowInsight(null)} className="relative flex flex-col items-center gap-1.5 p-2.5 rounded-lg transition-all duration-200" style={{ backgroundColor: isOn ? `${f.color}12` : 'rgba(255,255,255,0.02)', border: isOn ? `1px solid ${f.color}40` : '1px solid rgba(255,255,255,0.06)', opacity: f.phase2 && !isOn ? 0.5 : 1 }}>
                  <div className="flex items-center justify-center w-7 h-7 rounded-md" style={{ backgroundColor: isOn ? `${f.color}20` : 'rgba(255,255,255,0.03)', color: isOn ? f.color : 'var(--text-muted)' }}>{f.icon}</div>
                  <div className="text-center">
                    <div className="font-mono text-[9px] uppercase tracking-[0.06em] font-bold" style={{ color: isOn ? f.color : 'var(--text-secondary)' }}>{f.label}</div>
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full mt-0.5" style={{ backgroundColor: isOn ? f.color : 'transparent', boxShadow: isOn ? `0 0 6px ${f.color}` : 'none' }} />
                  {showInsight === f.key && (
                    <div className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 rounded-lg text-left" style={{ backgroundColor: 'var(--bg-surface-hover)', border: `1px solid ${f.color}30`, boxShadow: '0 10px 40px rgba(0,0,0,0.8)' }}>
                      <div className="text-[10px] font-bold mb-1" style={{ color: f.color }}>{f.label} — {f.description}</div>
                      <div className="text-[9px] mb-1" style={{ color: 'var(--text-secondary)' }}>{f.insight}</div>
                      <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Limitation: {f.limitation}</div>
                      <div className="mt-1.5 flex gap-2 font-mono text-[8px]">
                        <span style={{ color: '#00f0ff' }}>Swing: +{f.swingPts}pts</span>
                        <span style={{ color: '#7000ff' }}>Invest: +{f.investPts}pts</span>
                      </div>
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 rotate-45" style={{ backgroundColor: 'var(--bg-surface-hover)', borderRight: `1px solid ${f.color}30`, borderBottom: `1px solid ${f.color}30` }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Presets */}
          <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] mr-3" style={{ color: 'var(--text-muted)' }}>Quick Presets:</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {DEFAULT_PRESETS.map((preset) => (
                <button key={preset.name} onClick={() => applyPreset(preset)} className="font-mono text-[9px] uppercase tracking-[0.06em] px-3 py-1.5 rounded-md transition-all duration-200 hover:border-[#00f0ff]" style={{ color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.02)' }} title={preset.description}>
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="dash-anim rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid rgba(255,255,255,0.06)', opacity: 0, transform: 'translateY(20px)' }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {[
                    { field: 'ticker' as const, label: 'Ticker', w: 'w-32' },
                    { field: 'swingScore' as const, label: 'Swing', w: 'w-24' },
                    { field: 'investScore' as const, label: 'Invest', w: 'w-24' },
                    { field: null, label: 'Signals', w: '' },
                    { field: 'price' as const, label: 'Price', w: 'w-24' },
                    { field: 'change' as const, label: 'Chg%', w: 'w-20' },
                    { field: null, label: 'Cap / Sector', w: 'w-36' },
                  ].map((col) => (
                    <th key={col.label} className={`px-3 py-3 text-left font-mono text-[9px] uppercase tracking-[0.1em] ${col.w}`} style={{ color: 'var(--text-muted)' }}>
                      {col.field ? (
                        <button onClick={() => handleSort(col.field!)} className="flex items-center gap-1 transition-colors hover:text-[#00f0ff]" style={{ color: 'var(--text-muted)' }}>
                          {col.label} <SortIcon field={col.field!} />
                        </button>
                      ) : col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <Activity size={28} className="mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
                      <p className="font-mono text-xs uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>No setups match the selected criteria</p>
                      <button onClick={resetAll} className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] px-4 py-2 rounded" style={{ color: 'var(--accent-primary)', border: '1px solid rgba(0,240,255,0.2)' }}>Clear Filters</button>
                    </td>
                  </tr>
                ) : (
                  filtered.map((stock, idx) => (
                    <tr key={stock.ticker} className="transition-colors hover:bg-[rgba(255,255,255,0.02)]" style={{ borderBottom: idx < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      {/* Ticker */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-md flex items-center justify-center font-mono text-[9px] font-bold" style={{ backgroundColor: `${scoreColor(Math.max(stock.swingScore, stock.investScore))}15`, color: scoreColor(Math.max(stock.swingScore, stock.investScore)) }}>
                            {stock.ticker.slice(0, 2)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{stock.ticker}</div>
                            <div className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{stock.name.length > 18 ? stock.name.slice(0, 18) + '...' : stock.name}</div>
                          </div>
                        </div>
                      </td>

                      {/* Swing Score */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-bold" style={{ backgroundColor: `${scoreColor(stock.swingScore)}15`, color: scoreColor(stock.swingScore), border: `1px solid ${scoreColor(stock.swingScore)}30` }}>{stock.swingScore}</div>
                          <div className="flex-1 hidden lg:block">
                            <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '48px' }}>
                              <div className="h-full rounded-full" style={{ width: `${stock.swingScore}%`, backgroundColor: scoreColor(stock.swingScore) }} />
                            </div>
                            <div className="font-mono text-[8px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{scoreLabel(stock.swingScore)}</div>
                          </div>
                        </div>
                      </td>

                      {/* Invest Score */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-md flex items-center justify-center font-mono text-xs font-bold" style={{ backgroundColor: `${scoreColor(stock.investScore)}15`, color: scoreColor(stock.investScore), border: `1px solid ${scoreColor(stock.investScore)}30` }}>{stock.investScore}</div>
                          <div className="flex-1 hidden lg:block">
                            <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.06)', width: '48px' }}>
                              <div className="h-full rounded-full" style={{ width: `${stock.investScore}%`, backgroundColor: scoreColor(stock.investScore) }} />
                            </div>
                            <div className="font-mono text-[8px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{scoreLabel(stock.investScore)}</div>
                          </div>
                        </div>
                      </td>

                      {/* Signals */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {FILTER_CONFIG.map((f) => {
                            const on = stock[f.key];
                            return (
                              <div key={f.key} className="flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[8px] uppercase tracking-[0.04em]" style={{ backgroundColor: on ? `${f.color}12` : 'transparent', color: on ? f.color : 'var(--text-muted)', border: on ? `1px solid ${f.color}25` : '1px solid rgba(255,255,255,0.04)', opacity: f.phase2 && !on ? 0.25 : 1 }} title={f.description}>
                                <span className={on ? '' : 'opacity-30'}>{f.icon}</span>
                                <span className="hidden md:inline">{f.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-3 py-3 font-mono text-sm" style={{ color: 'var(--text-primary)' }}>${stock.price.toFixed(2)}</td>

                      {/* Change */}
                      <td className="px-3 py-3">
                        <span className="font-mono text-sm font-bold" style={{ color: stock.change >= 0 ? 'var(--accent-long)' : 'var(--accent-short)' }}>
                          {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
                        </span>
                      </td>

                      {/* Cap / Sector */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[8px] uppercase px-1.5 py-0.5 rounded" style={{ backgroundColor: capBg(stock.marketCap), color: capColor(stock.marketCap) }}>{capLabel(stock.marketCap)}</span>
                          <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{stock.sector}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>Showing {filtered.length} of {STOCK_DATA.length} equities</span>
            <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>◆ Data refreshes every 60s</span>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>Grades:</span>
          {[{ l: 'A+ (80-100)', c: '#00f0ff' }, { l: 'B+ (60-79)', c: '#7000ff' }, { l: 'C (40-59)', c: '#ffbc00' }, { l: 'D (0-39)', c: '#ff003c' }].map((g) => (
            <div key={g.l} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: g.c }} />
              <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{g.l}</span>
            </div>
          ))}
          <div className="flex items-center gap-3 ml-4">
            {([['Large', '#00f0ff'], ['Mid', '#7000ff'], ['Small', '#ff003c']] as const).map(([l, c]) => (
              <div key={l} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: c }} />
                <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
