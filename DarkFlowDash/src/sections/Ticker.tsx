const tickerItems = [
  { text: '12,847 ACTIVE TRADERS', highlight: true },
  { text: '$2.4B VOLUME ANALYZED', highlight: true },
  { text: 'LIVE API: CONNECTED', highlight: false, live: true },
  { text: '24/7 MARKET SCANNING', highlight: false },
  { text: '3 INDICATOR TIERS', highlight: false },
  { text: '99.7% UPTIME SLA', highlight: true },
  { text: 'EXECUTE AT SCALE', highlight: false },
];

function TickerContent() {
  return (
    <>
      {tickerItems.map((item, i) => (
        <span key={i} className="flex items-center gap-6 shrink-0">
          <span
            className="font-mono text-xs uppercase tracking-[0.1em] whitespace-nowrap"
            style={{
              color: item.highlight ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            {item.live && (
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mr-2"
                style={{ backgroundColor: '#28c840' }}
              />
            )}
            {item.text}
          </span>
          <span style={{ color: 'var(--text-muted)' }}>◆</span>
        </span>
      ))}
    </>
  );
}

export default function Ticker() {
  return (
    <section
      className="w-full h-16 flex items-center overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div className="flex animate-marquee whitespace-nowrap">
        <div className="flex items-center gap-6 px-3">
          <TickerContent />
        </div>
        <div className="flex items-center gap-6 px-3">
          <TickerContent />
        </div>
      </div>
    </section>
  );
}
