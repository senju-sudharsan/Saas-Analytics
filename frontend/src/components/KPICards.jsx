// Header.jsx — top navigation bar
import { motion } from "framer-motion";
import { RefreshCw, BarChart2 } from "lucide-react";
import { C } from "./shared.jsx";

export default function Header({ lastUpdated, onRefresh, loading }) {
  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(13,15,20,0.82)",
      backdropFilter: "blur(20px)",
      borderBottom: `1px solid ${C.border}`,
      padding: "0 28px",
    }}>
      <div style={{ maxWidth: 1340, margin: "0 auto", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: `linear-gradient(135deg, ${C.gold} 0%, #a87c1e 100%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BarChart2 size={17} color="#000" strokeWidth={2.5} />
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: "0.9rem", color: C.textPri, lineHeight: 1 }}>SaaS Analytics</p>
            <p style={{ fontSize: "0.58rem", color: C.textDim, letterSpacing: "0.08em", textTransform: "uppercase" }}>Enterprise Intelligence</p>
          </div>
        </div>

        {/* right */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {lastUpdated && (
            <p style={{ fontSize: "0.65rem", color: C.textDim }}>Updated {lastUpdated}</p>
          )}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={onRefresh}
            disabled={loading}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 9,
              background: loading ? "rgba(212,174,69,0.08)" : "rgba(212,174,69,0.12)",
              border: `1px solid ${C.borderHi || "rgba(212,174,69,0.25)"}`,
              color: C.gold, fontSize: "0.72rem", fontWeight: 600, fontFamily: "Poppins",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            <RefreshCw size={13} style={{ animation: loading ? "spin 0.8s linear infinite" : "none" }} />
            Refresh
          </motion.button>
        </div>
      </div>
    </header>
  );
}