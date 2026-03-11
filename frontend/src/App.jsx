import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  Cell, LabelList, ReferenceLine
} from "recharts";
import {
  TrendingUp, DollarSign, Activity, AlertTriangle,
  Users, BarChart2, RefreshCw, Filter, Upload, ChevronDown,
  Zap, Target, Shield, ArrowUpRight, ArrowDownRight
} from "lucide-react";

const API_BASE = "http://localhost:8000";

// ─── Helpers ───────────────────────────────────────────────────────────────
const fmt = (n, prefix = "₹") =>
  n == null ? "—" :
  Math.abs(n) >= 1e5 ? `${prefix}${(n / 1e5).toFixed(2)}L` :
  Math.abs(n) >= 1e3 ? `${prefix}${(n / 1e3).toFixed(1)}K` :
  `${prefix}${Number(n).toFixed(0)}`;

const pct = (n) => n == null ? "—" : `${(n * 100).toFixed(1)}%`;

const COLORS = {
  gold:    "#F5A623",
  teal:    "#00C9A7",
  rose:    "#FF6B8A",
  indigo:  "#818CF8",
  amber:   "#FBBF24",
  emerald: "#34D399",
  sky:     "#38BDF8",
  fuchsia: "#E879F9",
};

// ─── Animated count-up hook ────────────────────────────────────────────────
function useCountUp(target, duration = 900) {
  const [display, setDisplay] = useState(target);
  const prev = useRef(null);
  useEffect(() => {
    if (typeof target !== "number" || isNaN(target)) { setDisplay(target); return; }
    const start = prev.current ?? 0;
    const diff  = target - start;
    const steps = 40;
    let i = 0;
    const id = setInterval(() => {
      i++;
      const eased = 1 - Math.pow(1 - i / steps, 3);
      setDisplay(start + diff * eased);
      if (i >= steps) { clearInterval(id); prev.current = target; }
    }, duration / steps);
    return () => clearInterval(id);
  }, [target]);
  return display;
}

// ─── Card ──────────────────────────────────────────────────────────────────
function Card({ children, className = "", accent, style = {} }) {
  return (
    <div className={`card ${className}`} style={{ "--accent": accent ?? "transparent", ...style }}>
      {accent && <div className="card-accent-bar" style={{ background: accent }} />}
      {children}
    </div>
  );
}

// ─── KPI Tile — with relative weight mini-bar ──────────────────────────────
function KpiTile({ label, value, rawValue, sub, icon: Icon, color, trend, weight = 0 }) {
  const animated   = useCountUp(rawValue);
  const displayVal = typeof rawValue === "number" ? fmt(animated) : value;
  const isPos      = trend >= 0;
  const [hov, setHov] = useState(false);

  return (
    <div
      className="kpi-tile"
      style={{ "--kpi-color": color, transform: hov ? "translateY(-3px)" : "none", transition: "transform .2s ease, box-shadow .2s ease",
        boxShadow: hov ? `0 8px 32px ${color}22, 0 0 0 1px ${color}30` : undefined }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="kpi-glow" style={{ background: `radial-gradient(ellipse at top left, ${color}15 0%, transparent 68%)` }} />
      <div className="kpi-header">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon" style={{ background: `${color}16`, color, boxShadow: `0 0 10px ${color}30` }}>
          <Icon size={15} />
        </span>
      </div>
      <div className="kpi-value">{displayVal}</div>
      {sub != null && (
        <div className={`kpi-trend ${isPos ? "pos" : "neg"}`}>
          {isPos ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
          <span>{sub}</span>
        </div>
      )}
      {/* relative weight bar at bottom */}
      <div className="kpi-weight-track">
        <div className="kpi-weight-fill" style={{ width: `${Math.max(weight * 100, 4)}%`, background: color, boxShadow: `0 0 6px ${color}66`, opacity: hov ? 0.9 : 0.55, transition: "width .8s ease, opacity .2s" }} />
      </div>
    </div>
  );
}

// ─── Insight Card ──────────────────────────────────────────────────────────
function InsightCard({ label, value, sub, icon: Icon, color }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      className="insight-card"
      style={{ "--ins-color": color, transform: hov ? "translateY(-2px)" : "none",
        transition: "transform .18s ease, box-shadow .18s ease",
        boxShadow: hov ? `0 6px 24px ${color}1a, inset 0 0 0 1px ${color}28` : `inset 0 0 0 1px transparent` }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div className="insight-top-bar" style={{ background: `linear-gradient(90deg, ${color}cc, transparent)`, opacity: hov ? 1 : 0.7, transition: "opacity .2s" }} />
      <div className="insight-inner">
        <div className="insight-icon-wrap" style={{ background: `${color}16`, boxShadow: hov ? `0 0 18px ${color}44` : `0 0 10px ${color}1a`, transition: "box-shadow .2s" }}>
          <Icon size={17} style={{ color }} />
        </div>
        <div className="insight-text">
          <div className="insight-label">{label}</div>
          <div className="insight-value">{value}</div>
          <div className="insight-sub">{sub}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Section ───────────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <section className="section">
      <div className="section-header">
        <span className="section-pulse" />
        <span className="section-title">{title}</span>
        <span className="section-rule" />
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

// ─── Chart title with coloured pip ─────────────────────────────────────────
function ChartTitle({ children, color }) {
  return (
    <div className="chart-title-row">
      <span className="chart-title-pip" style={{ background: color ?? COLORS.gold, boxShadow: `0 0 6px ${color ?? COLORS.gold}88` }} />
      <span className="chart-title">{children}</span>
    </div>
  );
}

// ─── Custom Tooltip ────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label, isRatio }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="ct-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <strong>{isRatio ? Number(p.value).toFixed(3) : fmt(p.value)}</strong>
        </p>
      ))}
    </div>
  );
};
const RatioTooltip = (props) => <ChartTooltip {...props} isRatio />;

// ─── Filter Bar ────────────────────────────────────────────────────────────
function FilterBar({ filters, setFilters, onApply, onReset }) {
  const [open, setOpen] = useState(false);
  const hasActive = Object.values(filters).some(v => v !== "");
  return (
    <div className="filter-bar">
      <button
        className={`btn-outline ${hasActive ? "btn-outline-active" : ""}`}
        onClick={() => setOpen(o => !o)}
      >
        <Filter size={12} /> Filters
        {hasActive && <span className="filter-dot" />}
        <ChevronDown size={12} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </button>
      {open && (
        <div className="filter-dropdown">
          <div className="filter-dropdown-title">Filter Dashboard</div>
          {[
            { key: "region",  label: "Region",  opts: ["North","South","East","West"] },
            { key: "segment", label: "Segment", opts: ["Enterprise","SMB","Startup"] },
            { key: "product", label: "Product", opts: ["CRM Suite","Analytics Pro","Marketing Hub","Finance Cloud"] },
          ].map(({ key, label, opts }) => (
            <div key={key} className="filter-group">
              <label>{label}</label>
              <select value={filters[key]} onChange={e => setFilters(f => ({ ...f, [key]: e.target.value }))}>
                <option value="">All</option>
                {opts.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          <div className="filter-group" style={{ flexDirection: "row", gap: 8 }}>
            <div style={{ flex: 1 }}><label>From</label>
              <input type="date" value={filters.start_date} onChange={e => setFilters(f => ({ ...f, start_date: e.target.value }))} />
            </div>
            <div style={{ flex: 1 }}><label>To</label>
              <input type="date" value={filters.end_date} onChange={e => setFilters(f => ({ ...f, end_date: e.target.value }))} />
            </div>
          </div>
          <div className="filter-actions">
            <button className="btn-ghost" onClick={() => { onReset(); setOpen(false); }}>Reset</button>
            <button className="btn-primary" onClick={() => { onApply(); setOpen(false); }}>Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Upload Button ─────────────────────────────────────────────────────────
function UploadBtn({ onUpload }) {
  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    try {
      const res  = await fetch(`${API_BASE}/upload`, { method: "POST", body: form });
      const data = await res.json();
      alert(`Uploaded! ${data.rows} rows loaded.`);
      onUpload();
    } catch { alert("Upload failed – is the backend running?"); }
  };
  return (
    <label className="btn-outline" style={{ cursor: "pointer" }}>
      <Upload size={12} /> Upload CSV
      <input type="file" accept=".csv" style={{ display: "none" }} onChange={handleFile} />
    </label>
  );
}

// ─── Leakage Gauge ─────────────────────────────────────────────────────────
function LeakageGauge({ count, loss, total = 600 }) {
  const ratio    = Math.min(count / Math.max(total, 1), 1);
  const R        = 52;
  const cx = 80, cy = 80;
  const toXY = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

  const [tx1, ty1] = toXY(Math.PI, R);
  const [tx2, ty2] = toXY(0,       R);
  const trackD = `M ${tx1} ${ty1} A ${R} ${R} 0 0 1 ${tx2} ${ty2}`;

  const endAngle = Math.PI + Math.PI * ratio;
  const [fx1, fy1] = toXY(Math.PI,  R);
  const [fx2, fy2] = toXY(endAngle, R);
  const lg    = ratio > 0.5 ? 1 : 0;
  const fillD = ratio > 0 ? `M ${fx1} ${fy1} A ${R} ${R} 0 ${lg} 1 ${fx2} ${fy2}` : "";
  const [nx, ny] = toXY(endAngle, R);

  const riskColor = ratio < 0.05 ? COLORS.teal : ratio < 0.15 ? COLORS.amber : COLORS.rose;
  const riskLabel = ratio < 0.05 ? "LOW RISK" : ratio < 0.15 ? "MODERATE" : "HIGH RISK";

  return (
    <div className="gauge-wrap">
      <svg viewBox="0 0 160 100" style={{ width: "100%", maxHeight: 115 }}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor={COLORS.teal}  />
            <stop offset="50%"  stopColor={COLORS.amber} />
            <stop offset="100%" stopColor={COLORS.rose}  />
          </linearGradient>
        </defs>
        {/* track layers */}
        <path d={trackD} fill="none" stroke="#131e2a"          strokeWidth="12" strokeLinecap="round" />
        <path d={trackD} fill="none" stroke="url(#gaugeGrad)"  strokeWidth="12" strokeLinecap="round" opacity="0.12" />
        {/* filled arc */}
        {fillD && (
          <path d={fillD} fill="none" stroke={riskColor} strokeWidth="12" strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${riskColor}99)` }} />
        )}
        {/* needle dot */}
        {ratio > 0 && (
          <>
            <circle cx={nx} cy={ny} r="7"  fill={`${riskColor}22`} />
            <circle cx={nx} cy={ny} r="4.5" fill={riskColor} style={{ filter: `drop-shadow(0 0 5px ${riskColor})` }} />
          </>
        )}
        {/* centre count */}
        <text x={cx} y={cy - 18} textAnchor="middle" fill={riskColor} fontSize="22" fontWeight="800" letterSpacing="-0.5">{count}</text>
        <text x={cx} y={cy - 4}  textAnchor="middle" fill="#36485a"   fontSize="6.5" letterSpacing="1.2">LEAKING ORDERS</text>
        {/* risk label badge */}
        <rect x={cx - 16} y={cy + 2} width="32" height="10" rx="3" fill={`${riskColor}18`} stroke={`${riskColor}44`} strokeWidth="0.5" />
        <text x={cx} y={cy + 9.5} textAnchor="middle" fill={riskColor} fontSize="5.5" fontWeight="700" letterSpacing="0.8">{riskLabel}</text>
        {/* tick marks */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const a = Math.PI + Math.PI * t;
          const [x1, y1] = toXY(a, R - 8);
          const [x2, y2] = toXY(a, R - 15);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e3040" strokeWidth="1.2" />;
        })}
        <text x={cx - R - 2} y={cy + 18} fill="#253545" fontSize="6">0%</text>
        <text x={cx + R - 9} y={cy + 18} fill="#253545" fontSize="6">100%</text>
      </svg>

      <div className="gauge-stats">
        <div className="gauge-stat">
          <span className="gauge-stat-val" style={{ color: riskColor }}>{fmt(Math.abs(loss))}</span>
          <span className="gauge-stat-lbl">Total loss exposure</span>
        </div>
        <div className="gauge-divider" />
        <div className="gauge-stat">
          <span className="gauge-stat-val" style={{ color: COLORS.amber }}>
            {total > 0 ? `${((count / total) * 100).toFixed(1)}%` : "0%"}
          </span>
          <span className="gauge-stat-lbl">Of total orders</span>
        </div>
      </div>
      <p className="leakage-hint">
        Leakage driven by high discounts eroding margin below break-even.
        Consider segment-level discount guardrails.
      </p>
    </div>
  );
}

// ─── Region Map ─────────────────────────────────────────────────────────────
function RegionMap({ data }) {
  if (!data?.length) return (
    <div style={{ height: 240, display: "flex", alignItems: "center", justifyContent: "center", color: "#334" }}>No data</div>
  );
  const byLabel = Object.fromEntries(data.map(d => [d.label, d.value]));
  const maxVal  = Math.max(...Object.values(byLabel).filter(v => v > 0), 1);
  const tiles   = [
    { key: "North", cx: 50, cy: 18, color: COLORS.sky     },
    { key: "South", cx: 50, cy: 82, color: COLORS.teal    },
    { key: "East",  cx: 82, cy: 50, color: COLORS.fuchsia },
    { key: "West",  cx: 18, cy: 50, color: COLORS.gold    },
  ];
  const [hovered, setHovered] = useState(null);

  return (
    <div style={{ position: "relative", height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", maxHeight: 240, overflow: "visible" }}>
        <defs>
          {tiles.map(t => (
            <radialGradient key={t.key} id={`rg-${t.key}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor={t.color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={t.color} stopOpacity="0.15" />
            </radialGradient>
          ))}
        </defs>
        <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" strokeWidth="0.3" opacity="0.07" />
        <circle cx="50" cy="50" r="26" fill="none" stroke="#fff" strokeWidth="0.3" strokeDasharray="2 2" opacity="0.06" />
        <line x1="50" y1="8"  x2="50" y2="92" stroke="#fff" strokeWidth="0.2" opacity="0.06" />
        <line x1="8"  y1="50" x2="92" y2="50" stroke="#fff" strokeWidth="0.2" opacity="0.06" />
        <text x="50" y="47.5" textAnchor="middle" fill="#2e3f50" fontSize="3.2" fontWeight="700" letterSpacing="0.6">INDIA</text>
        <text x="50" y="52.5" textAnchor="middle" fill="#243040" fontSize="2.5">REGIONS</text>

        {tiles.map(t => {
          const val   = byLabel[t.key] ?? 0;
          const ratio = val / maxVal;
          const r     = 8 + ratio * 9.5;
          const isHov = hovered === t.key;
          const ttx   = t.cx < 50 ? t.cx + r + 1 : t.cx - r - 25;
          const tty   = t.cy < 50 ? t.cy + r + 2  : t.cy - r - 13;
          return (
            <g key={t.key} style={{ cursor: "pointer" }}
              onMouseEnter={() => setHovered(t.key)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* outer pulse ring on hover */}
              <circle cx={t.cx} cy={t.cy} r={r + 5}
                fill="none" stroke={t.color}
                strokeWidth={isHov ? 0.8 : 0}
                opacity={isHov ? 0.3 : 0}
                style={{ transition: "all .22s" }}
              />
              <circle cx={t.cx} cy={t.cy} r={r + 2.5}
                fill="none" stroke={t.color}
                strokeWidth={isHov ? 1.2 : 0.5}
                opacity={isHov ? 0.5 : 0.15}
                style={{ transition: "all .22s" }}
              />
              {/* main bubble */}
              <circle cx={t.cx} cy={t.cy} r={r}
                fill={`url(#rg-${t.key})`}
                opacity={isHov ? 1 : 0.7}
                style={{ transition: "opacity .22s" }}
              />
              <text x={t.cx} y={t.cy + 1.5} textAnchor="middle" fill="#fff" fontSize="3" fontWeight="800">{t.key}</text>
              <text x={t.cx} y={t.cy + 5.5} textAnchor="middle" fill={t.color} fontSize="2.9" fontWeight="600">{fmt(val)}</text>
              {/* hover callout */}
              {isHov && (
                <g>
                  <rect x={ttx} y={tty} width="24" height="11" rx="2"
                    fill="#0a0f14" stroke={t.color} strokeWidth="0.5" opacity="0.98" />
                  <text x={ttx+12} y={tty+4.5} textAnchor="middle" fill="#7a8fa6" fontSize="2.5">{t.key} profit</text>
                  <text x={ttx+12} y={tty+8.5} textAnchor="middle" fill="#fff" fontSize="3" fontWeight="700">{fmt(val)}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [data,       setData]      = useState(null);
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState(null);
  const [lastUpdate, setLastUpdate]= useState(null);

  const defaultFilters = { region: "", segment: "", product: "", start_date: "", end_date: "" };
  const [filters,        setFilters] = useState(defaultFilters);
  const [appliedFilters, setApplied] = useState(defaultFilters);

  const fetchData = useCallback(async (f = appliedFilters) => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams();
      if (f.region)     params.set("region",     f.region);
      if (f.segment)    params.set("segment",    f.segment);
      if (f.product)    params.set("product",    f.product);
      if (f.start_date) params.set("start_date", f.start_date);
      if (f.end_date)   params.set("end_date",   f.end_date);
      const res  = await fetch(`${API_BASE}/dashboard?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setData(json);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch(e) { setError(e.message); }
    finally    { setLoading(false); }
  }, [appliedFilters]);

  useEffect(() => { fetchData(defaultFilters); }, []);

  const applyFilters = () => { setApplied(filters); fetchData(filters); };
  const resetFilters = () => { setFilters(defaultFilters); setApplied(defaultFilters); fetchData(defaultFilters); };

  // ── derived ────────────────────────────────────────────────────────────────
  const revTrend    = data?.revenue_trend    ?? [];
  const profTrend   = data?.profit_trend     ?? [];
  const segProfit   = data?.segment_profit   ?? [];
  const regProfit   = data?.regional_profit  ?? [];
  const topProducts = data?.top_products     ?? [];
  const volatility  = data?.volatility_index ?? [];
  const kpis        = data?.kpis             ?? {};
  const leakage     = data?.revenue_leakage  ?? {};

  const combinedTrend = revTrend.map((r, i) => ({
    label: r.label, Revenue: r.value, Profit: profTrend[i]?.value ?? 0,
  }));

  const avgProfit = profTrend.length
    ? profTrend.reduce((s, d) => s + d.value, 0) / profTrend.length : null;

  const clusterColors = [COLORS.teal, COLORS.gold, COLORS.fuchsia];
  const clusterData   = Object.entries(data?.customer_segments ?? {}).map(([k, v], i) => ({
    name: `Cluster ${k}`, value: v, fill: clusterColors[i % 3],
  }));

  // KPI relative weights — for the mini-bar at tile bottom
  const kpiRaws = [
    Math.abs(kpis.total_revenue ?? 0),
    Math.abs(kpis.total_profit ?? 0),
    Math.abs(kpis.avg_profit_margin ?? 0) * 1000, // normalise %
    Math.abs(leakage.total_loss ?? 0),
  ];
  const kpiMax = Math.max(...kpiRaws, 1);
  const kpiWeights = kpiRaws.map(v => v / kpiMax);

  return (
    <>
      {/* ── NAV ── */}
      <nav className="nav">
        <div className="nav-brand">
          <div className="nav-logo" style={{ background: "linear-gradient(135deg, #1a2332, #0e1520)", boxShadow: `0 0 0 1px ${COLORS.gold}33, 0 0 16px ${COLORS.gold}11` }}>
            <BarChart2 size={18} color={COLORS.gold} />
          </div>
          <div>
            <div className="nav-title">SaaS Analytics</div>
            <div className="nav-sub">ENTERPRISE INTELLIGENCE</div>
          </div>
        </div>
        <div className="nav-actions">
          {/* LIVE badge */}
          <div className="nav-live">
            <span className="live-dot" />
            <span className="live-label">LIVE</span>
            {lastUpdate && <span className="nav-ts">{lastUpdate}</span>}
          </div>
          <FilterBar filters={filters} setFilters={setFilters} onApply={applyFilters} onReset={resetFilters} />
          <UploadBtn onUpload={() => fetchData(appliedFilters)} />
          <button className="btn-primary" onClick={() => fetchData(appliedFilters)} disabled={loading}>
            <RefreshCw size={12} className={loading ? "spin" : ""} />
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </nav>

      {/* ── ERROR BANNER ── */}
      {error && (
        <div className="error-banner">
          <AlertTriangle size={14} />
          <strong>Cannot reach backend:</strong> {error}.
          Run <code>uvicorn main:app --reload</code> on port 8000.
        </div>
      )}

      {/* ── REFRESH OVERLAY — keeps existing data visible while re-fetching ── */}
      {loading && data && (
        <div style={{ position: "fixed", top: 56, left: 0, right: 0, zIndex: 40, pointerEvents: "none" }}>
          <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${COLORS.gold}, ${COLORS.teal}, transparent)`,
            animation: "shimmerBar 1.4s ease-in-out infinite" }} />
        </div>
      )}

      <main className="main">

        {/* ── KPI ROW ── */}
        {loading && !data ? (
          <div className="skeleton-grid">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <div className="kpi-grid">
            <KpiTile label="Total Revenue"     rawValue={kpis.total_revenue}                         color={COLORS.gold}  icon={DollarSign}    trend={1}  weight={kpiWeights[0]} sub={`Forecast: ${fmt(kpis.forecast_next_month)}`} />
            <KpiTile label="Total Profit"      rawValue={kpis.total_profit}                          color={COLORS.teal}  icon={TrendingUp}    trend={kpis.total_profit >= 0 ? 1 : -1} weight={kpiWeights[1]} sub={`Margin: ${pct(kpis.avg_profit_margin / 100)}`} />
            <KpiTile label="Avg Profit Margin" rawValue={kpis.avg_profit_margin}                     color={COLORS.sky}   icon={Target}        trend={kpis.avg_profit_margin >= 20 ? 1 : -1} weight={kpiWeights[2]} sub="SaaS benchmark: 20%+" />
            <KpiTile label="Revenue Leakage"   rawValue={Math.abs(leakage.total_loss ?? 0)}          color={COLORS.rose}  icon={AlertTriangle} trend={-1} weight={kpiWeights[3]} sub={`${leakage.count ?? 0} negative-profit orders`} />
          </div>
        )}

        {/* ── ML INSIGHT ROW ── */}
        {data && (
          <div className="insight-row">
            <InsightCard label="Avg Order Profit (RF)" icon={Zap}      color={COLORS.indigo}
              value={fmt(data.ml_forecast?.prediction)}
              sub={`Random Forest · per-order avg · R² ${pct(data.ml_forecast?.accuracy)}`} />
            <InsightCard label="Anomaly Detection"    icon={Shield}   color={COLORS.rose}
              value={`${data.anomaly_detection?.count ?? 0} orders`}
              sub={`Isolation Forest · ${fmt(Math.abs(data.anomaly_detection?.loss ?? 0))} loss`} />
            <InsightCard label="Discount Correlation" icon={Activity} color={COLORS.amber}
              value={
                <span style={{ color: data.discount_profit_correlation < 0 ? COLORS.rose : COLORS.teal }}>
                  {(data.discount_profit_correlation ?? 0).toFixed(4)}
                </span>
              }
              sub="Spearman rank · discount↔profit" />
            <InsightCard label="Customer Clusters"    icon={Users}    color={COLORS.emerald}
              value={`${Object.values(data.customer_segments ?? {}).reduce((a,b)=>a+b,0)} orders`}
              sub={Object.entries(data.customer_segments ?? {}).map(([k,v])=>`C${k}: ${v}`).join(" · ")} />
          </div>
        )}

        {/* ── TRENDS ── */}
        <Section title="Revenue & Profit Trends">
          <div className="chart-grid-2">

            <Card accent={COLORS.gold}>
              <ChartTitle color={COLORS.gold}>Monthly Revenue vs Profit</ChartTitle>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={combinedTrend} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor={COLORS.gold} stopOpacity={0.5} />
                      <stop offset="60%"  stopColor={COLORS.gold} stopOpacity={0.1} />
                      <stop offset="100%" stopColor={COLORS.gold} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gProf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor={COLORS.teal} stopOpacity={0.5} />
                      <stop offset="60%"  stopColor={COLORS.teal} stopOpacity={0.1} />
                      <stop offset="100%" stopColor={COLORS.teal} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" />
                  <XAxis dataKey="label" tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => fmt(v,"")} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#5a7080", paddingTop: 8 }} />
                  {avgProfit != null && (
                    <ReferenceLine y={avgProfit} stroke={COLORS.teal} strokeDasharray="4 4" strokeOpacity={0.35}
                      label={{ value: "avg profit", fill: COLORS.teal, fontSize: 9, opacity: 0.55, position: "insideTopRight" }} />
                  )}
                  {/* dot={r:0} + activeDot so dots only appear on hover */}
                  <Area type="monotone" dataKey="Revenue" stroke={COLORS.gold} fill="url(#gRev)" strokeWidth={2.5}
                    dot={{ r: 0 }} activeDot={{ r: 5, fill: COLORS.gold, stroke: "#0e1520", strokeWidth: 2 }} />
                  <Area type="monotone" dataKey="Profit"  stroke={COLORS.teal} fill="url(#gProf)" strokeWidth={2.5}
                    dot={{ r: 0 }} activeDot={{ r: 5, fill: COLORS.teal, stroke: "#0e1520", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card accent={COLORS.indigo}>
              <ChartTitle color={COLORS.indigo}>Revenue Volatility Index</ChartTitle>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={volatility} margin={{ top: 12, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    {volatility.map((d, i) => {
                      const v  = d.value ?? 0;
                      const lo = v < 0.4 ? COLORS.teal   : v < 0.7 ? COLORS.indigo : COLORS.rose;
                      const hi = v < 0.4 ? "#007a65"     : v < 0.7 ? "#4338ca"     : "#c0162e";
                      return (
                        <linearGradient key={i} id={`vg${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%"   stopColor={lo} stopOpacity={0.95} />
                          <stop offset="100%" stopColor={hi} stopOpacity={0.4}  />
                        </linearGradient>
                      );
                    })}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" />
                  <XAxis dataKey="label" tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} domain={[0,1]} />
                  <Tooltip content={<RatioTooltip />} />
                  <ReferenceLine y={0.75} stroke={COLORS.rose} strokeDasharray="4 3" strokeOpacity={0.3}
                    label={{ value: "high", fill: COLORS.rose, fontSize: 9, opacity: 0.45, position: "insideTopRight" }} />
                  <Bar dataKey="value" name="Volatility" radius={[4,4,0,0]}>
                    {volatility.map((_, i) => <Cell key={i} fill={`url(#vg${i})`} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

          </div>
        </Section>

        {/* ── SEGMENT & REGIONAL ── */}
        <Section title="Segment & Regional Analysis">
          <div className="chart-grid-3">

            <Card accent={COLORS.gold}>
              <ChartTitle color={COLORS.gold}>Profit by Segment</ChartTitle>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={segProfit} layout="vertical" margin={{ top: 5, right: 56, left: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="segGrad0" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#c47c00" /><stop offset="100%" stopColor={COLORS.gold} />
                    </linearGradient>
                    <linearGradient id="segGrad1" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#007a65" /><stop offset="100%" stopColor={COLORS.teal} />
                    </linearGradient>
                    <linearGradient id="segGrad2" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#8b3fa8" /><stop offset="100%" stopColor={COLORS.fuchsia} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => fmt(v,"")} />
                  <YAxis type="category" dataKey="label" tick={{ fill: "#c0ccd8", fontSize: 12 }} tickLine={false} axisLine={false} width={75} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="value" name="Profit" radius={[0,6,6,0]}>
                    {segProfit.map((_, i) => <Cell key={i} fill={`url(#segGrad${i%3})`} />)}
                    <LabelList dataKey="value" position="right" formatter={v => fmt(v)} style={{ fill: "#7a9ab0", fontSize: 11 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card accent={COLORS.sky} style={{ position: "relative", overflow: "hidden" }}>
              <ChartTitle color={COLORS.sky}>Profit by Region</ChartTitle>
              <RegionMap data={regProfit} />
            </Card>

            <Card accent={COLORS.teal}>
              <ChartTitle color={COLORS.teal}>Customer Clusters (K-Means)</ChartTitle>
              <div className="cluster-explainer">
                <p className="cluster-what">
                  K-Means groups your <strong>{Object.values(data?.customer_segments ?? {}).reduce((a,b)=>a+b,0)} orders</strong> into
                  3 behavioural clusters on <em>sales</em>, <em>profit</em> &amp; <em>discount</em> — no labels needed.
                </p>
              </div>
              <div className="cluster-list">
                {clusterData.map((c, i) => {
                  const desc = [
                    { label: "High-value", hint: "Large deals, strong margin. Prioritise retention & upsells." },
                    { label: "Mid-tier",   hint: "Moderate spend, discount-sensitive. Good expansion targets." },
                    { label: "Price-led",  hint: "Small deals, high discounts. Watch margin erosion." },
                  ][i] ?? { label: `Cluster ${i}`, hint: "" };
                  return (
                    <div key={i} className="cluster-row-rich">
                      <div className="cluster-top">
                        <span className="cluster-dot" style={{ background: c.fill, boxShadow: `0 0 6px ${c.fill}88` }} />
                        <span className="cluster-badge" style={{ color: c.fill, borderColor: `${c.fill}44` }}>{desc.label}</span>
                        <span className="cluster-val">{c.value} orders</span>
                      </div>
                      <div className="cluster-bar-wrap" style={{ margin: "5px 0 3px" }}>
                        <div className="cluster-bar" style={{
                          width: `${(c.value / Math.max(...clusterData.map(x => x.value))) * 100}%`,
                          background: c.fill, boxShadow: `0 0 8px ${c.fill}55`
                        }} />
                      </div>
                      <p className="cluster-hint">{desc.hint}</p>
                    </div>
                  );
                })}
              </div>
            </Card>

          </div>
        </Section>

        {/* ── PRODUCTS ── */}
        <Section title="Product Performance & Risk">
          <div className="chart-grid-2">

            <Card accent={COLORS.amber}>
              <ChartTitle color={COLORS.amber}>Top Products by Profit</ChartTitle>
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={topProducts} margin={{ top: 24, right: 20, left: 0, bottom: 24 }}>
                  <defs>
                    {[COLORS.gold, COLORS.teal, COLORS.sky, COLORS.fuchsia].map((c, i) => (
                      <linearGradient key={i} id={`pg${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor={c} stopOpacity={1}   />
                        <stop offset="100%" stopColor={c} stopOpacity={0.3} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff07" />
                  <XAxis dataKey="label" tick={{ fill: "#5a7080", fontSize: 10, angle: -15, textAnchor: "end" }} tickLine={false} axisLine={false} interval={0} />
                  <YAxis tick={{ fill: "#4a6070", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => fmt(v,"")} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="value" name="Profit" radius={[6,6,0,0]}>
                    {topProducts.map((_, i) => <Cell key={i} fill={`url(#pg${i%4})`} />)}
                    <LabelList dataKey="value" position="top" formatter={v => fmt(v)} style={{ fill: "#7a9ab0", fontSize: 11, fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card accent={COLORS.rose}>
              <ChartTitle color={COLORS.rose}>Revenue Leakage</ChartTitle>
              <LeakageGauge
                count={leakage.count    ?? 0}
                loss ={leakage.total_loss ?? 0}
                total={600}
              />
            </Card>

          </div>
        </Section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-brand">
            <BarChart2 size={12} color={COLORS.gold} style={{ opacity: 0.7 }} />
            SaaS Analytics BI
          </span>
          <span className="footer-sep">·</span>
          <span>FastAPI + scikit-learn + React + Recharts</span>
          <span className="footer-sep">·</span>
          <span style={{ color: "#2a3a4a" }}>{new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}