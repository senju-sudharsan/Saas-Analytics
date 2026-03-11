// Charts.jsx — all chart components with correct dataKey mapping
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell, LabelList,
} from "recharts";
import { TrendingUp, Award, Zap, Activity } from "lucide-react";
import { C, fmtINR, fmtNum, fadeUp, Card, SectionTitle, Insight } from "./shared.jsx";

// ─── shared tooltip style ─────────────────────────────────────────────────────
const tooltipStyle = {
  contentStyle: {
    background: "#181c27",
    border: `1px solid rgba(212,174,69,0.2)`,
    borderRadius: 10,
    padding: "8px 14px",
    fontFamily: "Poppins, sans-serif",
    fontSize: "0.75rem",
    color: C.textPri,
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
  },
  itemStyle:  { color: C.textSec, padding: 0 },
  labelStyle: { color: C.textDim, marginBottom: 4 },
};

const axisStyle = { fontSize: "0.62rem", fontFamily: "Poppins, sans-serif", fill: C.textDim };

// ─── helper: normalise backend data ──────────────────────────────────────────
// Backend returns either:
//   Array: [{ label, value }, ...]          ← preferred
//   Object: { "2023-01": 50690, ... }       ← legacy
function toArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;            // already array
  return Object.entries(raw).map(([label, value]) => ({ label, value }));
}

// ─── TrendChart (Line) ────────────────────────────────────────────────────────
export function TrendChart({ data, color = C.gold, label, icon: Icon, insight }) {
  const arr = toArray(data);
  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Icon || TrendingUp} title={label} color={color} />
        {arr.length === 0 ? (
          <p style={{ color: C.textDim, fontSize: "0.75rem", textAlign: "center", padding: "24px 0" }}>No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={arr} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`lg-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={60}
                tickFormatter={v => `₹${v >= 1e5 ? (v/1e5).toFixed(0)+"L" : v >= 1e3 ? (v/1e3).toFixed(0)+"K" : v}`} />
              <Tooltip {...tooltipStyle} formatter={v => [fmtINR(v), label]} />
              <Line
                type="monotone" dataKey="value" stroke={color} strokeWidth={2.5}
                dot={false} activeDot={{ r: 5, fill: color, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
        <Insight text={insight} />
      </Card>
    </motion.div>
  );
}

// ─── BarSection (Segment / Regional) ─────────────────────────────────────────
export function BarSection({ data, title, subtitle, icon, colorOffset = 0, insight }) {
  const arr = toArray(data);
  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={icon} title={title} subtitle={subtitle} />
        {arr.length === 0 ? (
          <p style={{ color: C.textDim, fontSize: "0.75rem", textAlign: "center", padding: "24px 0" }}>No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={arr} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={60}
                tickFormatter={v => `₹${v >= 1e5 ? (v/1e5).toFixed(0)+"L" : v >= 1e3 ? (v/1e3).toFixed(0)+"K" : v}`} />
              <Tooltip {...tooltipStyle} formatter={v => [fmtINR(v), title]} />
              <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                {arr.map((_, i) => (
                  <Cell key={i} fill={C.palette[(i + colorOffset) % C.palette.length]} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
        <Insight text={insight} />
      </Card>
    </motion.div>
  );
}

// ─── ProductLeaderboard ───────────────────────────────────────────────────────
export function ProductLeaderboard({ data }) {
  const arr = toArray(data).slice(0, 8);
  const max = arr.length ? Math.max(...arr.map(d => d.value)) : 1;
  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Award} title="Top Products" subtitle="Ranked by revenue contribution" color={C.gold} />
        {arr.length === 0 ? (
          <p style={{ color: C.textDim, fontSize: "0.75rem", textAlign: "center", padding: "24px 0" }}>No data available</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {arr.map((item, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: "0.72rem", color: C.textSec, maxWidth: "60%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</span>
                  <span style={{ fontSize: "0.72rem", fontWeight: 600, color: C.gold }}>{fmtINR(item.value)}</span>
                </div>
                <div style={{ height: 5, borderRadius: 4, background: C.border }}>
                  <div style={{ height: "100%", borderRadius: 4, width: `${(item.value / max) * 100}%`,
                    background: `linear-gradient(90deg, ${C.palette[i % C.palette.length]}, ${C.palette[(i+2) % C.palette.length]})` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// ─── DiscountCorrelation ──────────────────────────────────────────────────────
export function DiscountCorrelation({ value, insight }) {
  const pct  = value != null ? Math.round(Math.abs(value) * 100) : 0;
  const dir  = value < 0 ? "negative" : "positive";
  const col  = value < -0.3 ? C.rose : value > 0.1 ? C.teal : C.gold;
  const label = value == null ? "No data" : `${value > 0 ? "+" : ""}${value.toFixed(3)} (${dir})`;

  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Zap} title="Discount–Profit Correlation" subtitle="How discounting impacts margins" color={col} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "12px 0" }}>
          {/* gauge ring */}
          <svg width={130} height={70} viewBox="0 0 130 70">
            <path d="M 10 65 A 55 55 0 0 1 120 65" fill="none" stroke={C.border} strokeWidth={10} strokeLinecap="round" />
            {value != null && (
              <path d="M 10 65 A 55 55 0 0 1 120 65" fill="none" stroke={col} strokeWidth={10} strokeLinecap="round"
                strokeDasharray={`${pct * 1.73} 1000`} style={{ transition: "stroke-dasharray 0.8s ease" }} />
            )}
            <text x={65} y={58} textAnchor="middle" fill={col} fontSize={15} fontWeight={700} fontFamily="Poppins">{pct}%</text>
          </svg>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "0.75rem", color: C.textSec }}>{label}</p>
            <p style={{ fontSize: "0.65rem", color: C.textDim, marginTop: 4 }}>Pearson coefficient</p>
          </div>
        </div>
        <Insight text={insight} />
      </Card>
    </motion.div>
  );
}

// ─── RevenueLeakage ───────────────────────────────────────────────────────────
export function RevenueLeakage({ data }) {
  const arr = toArray(data);
  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Activity} title="Revenue Leakage" subtitle="Identified loss areas" color={C.rose} />
        {arr.length === 0 ? (
          <p style={{ color: C.textDim, fontSize: "0.75rem", textAlign: "center", padding: "24px 0" }}>No leakage data</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={arr} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${v >= 1e5 ? (v/1e5).toFixed(0)+"L" : (v/1e3).toFixed(0)+"K"}`} />
              <YAxis type="category" dataKey="label" tick={{ ...axisStyle, fontSize:"0.6rem" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip {...tooltipStyle} formatter={v => [fmtINR(v), "Leakage"]} />
              <Bar dataKey="value" radius={[0, 5, 5, 0]} fill={C.rose} fillOpacity={0.75} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </motion.div>
  );
}

// ─── VolatilityIndex ──────────────────────────────────────────────────────────
export function VolatilityIndex({ data, insight }) {
  const arr = toArray(data);
  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Activity} title="Revenue Volatility" subtitle="Month-over-month variance index" color={C.violet} />
        {arr.length === 0 ? (
          <p style={{ color: C.textDim, fontSize: "0.75rem", textAlign: "center", padding: "24px 0" }}>No data available</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={arr} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={axisStyle} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={40}
                tickFormatter={v => v.toFixed(2)} />
              <Tooltip {...tooltipStyle} formatter={v => [v.toFixed(3), "Volatility"]} />
              <ReferenceLine y={0.5} stroke={C.rose} strokeDasharray="4 4" strokeWidth={1} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {arr.map((d, i) => (
                  <Cell key={i} fill={d.value > 0.5 ? C.rose : d.value > 0.25 ? C.gold : C.teal} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
        <Insight text={insight} />
      </Card>
    </motion.div>
  );
}

// ─── ForecastCard ─────────────────────────────────────────────────────────────
export function ForecastCard({ value }) {
  return (
    <motion.div variants={fadeUp}>
      <Card style={{ textAlign: "center", padding: "32px 24px", background: `linear-gradient(135deg, #13161e 0%, #16191f 100%)`, border: `1px solid ${C.goldDim || "rgba(212,174,69,0.2)"}` }}>
        <TrendingUp size={28} color={C.gold} style={{ margin: "0 auto 12px" }} />
        <p style={{ fontSize: "0.7rem", color: C.textDim, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Projected Revenue — Next Month</p>
        <p style={{ fontSize: "2.2rem", fontWeight: 700, color: C.gold, letterSpacing: "-0.02em" }}>
          {value != null ? fmtINR(value) : "Unavailable"}
        </p>
        {value != null && (
          <p style={{ fontSize: "0.7rem", color: C.textDim, marginTop: 8 }}>Based on ML trend model · indicative only</p>
        )}
      </Card>
    </motion.div>
  );
}