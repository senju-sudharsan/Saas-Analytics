// shared.jsx — design tokens, helpers, micro-components
export const C = {
  bg:       "#0d0f14",
  surface:  "#13161e",
  surfaceHi:"#181c27",
  border:   "rgba(255,255,255,0.07)",
  borderHi: "rgba(212,174,69,0.25)",
  gold:     "#d4ae45",
  goldDim:  "rgba(212,174,69,0.18)",
  teal:     "#5aa898",
  tealDim:  "rgba(90,168,152,0.18)",
  rose:     "#e05a50",
  roseDim:  "rgba(224,90,80,0.12)",
  violet:   "#9b7fe8",
  violetDim:"rgba(155,127,232,0.15)",
  textPri:  "#eef0f6",
  textSec:  "rgba(238,240,246,0.6)",
  textDim:  "rgba(238,240,246,0.35)",
  warn:     "#e05a50",
  palette:  ["#d4ae45","#5aa898","#9b7fe8","#e07a50","#5a98c8","#c85aa8","#a8c85a"],
};

export const fmtINR = (v) =>
  v == null ? "—"
  : new Intl.NumberFormat("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:0 }).format(v);

export const fmtPct = (v) =>
  v == null ? "—" : `${(v * 100).toFixed(1)}%`;

export const fmtNum = (v, decimals = 0) =>
  v == null ? "—" : new Intl.NumberFormat("en-IN", { maximumFractionDigits: decimals }).format(v);

// Framer-motion variant helpers
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22,1,0.36,1] } },
};

// Glass card wrapper
export const Card = ({ children, style = {}, ...rest }) => (
  <div style={{
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 18,
    padding: "22px 24px",
    backdropFilter: "blur(12px)",
    ...style,
  }} {...rest}>
    {children}
  </div>
);

// Section divider
export const Divider = ({ label }) => (
  <div style={{ display:"flex", alignItems:"center", gap:14, margin:"4px 0" }}>
    <div style={{ flex:1, height:1, background: C.border }} />
    <span style={{ fontSize:"0.7rem", fontWeight:600, letterSpacing:"0.12em", color: C.gold, textTransform:"uppercase", whiteSpace:"nowrap" }}>{label}</span>
    <div style={{ flex:1, height:1, background: C.border }} />
  </div>
);

// Skeleton loader
export const Skeleton = ({ height = 120, style = {} }) => (
  <div style={{
    height, borderRadius:18,
    background: `linear-gradient(90deg, ${C.surface} 25%, ${C.surfaceHi} 50%, ${C.surface} 75%)`,
    backgroundSize:"200% 100%",
    animation:"shimmer 1.4s infinite",
    ...style,
  }} />
);

// Section title inside a card
export const SectionTitle = ({ icon: Icon, title, subtitle, color = C.gold }) => (
  <div style={{ display:"flex", alignItems:"flex-start", gap:10, marginBottom:18 }}>
    {Icon && (
      <div style={{ width:32, height:32, borderRadius:9, background:`rgba(${hexToRgb(color)},0.12)`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <Icon size={15} color={color} />
      </div>
    )}
    <div>
      <p style={{ fontWeight:600, fontSize:"0.88rem", color: C.textPri }}>{title}</p>
      {subtitle && <p style={{ fontSize:"0.7rem", color: C.textDim, marginTop:2 }}>{subtitle}</p>}
    </div>
  </div>
);

// Insight bubble
export const Insight = ({ text }) => text ? (
  <div style={{ marginTop:16, padding:"10px 14px", borderRadius:10, background: C.goldDim, borderLeft:`2px solid ${C.gold}` }}>
    <p style={{ fontSize:"0.7rem", color: C.textSec, lineHeight:1.55 }}>{text}</p>
  </div>
) : null;

// Helper: hex colour → "r,g,b"
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}