import { motion } from "framer-motion";
import { LayoutDashboard, RefreshCw, Clock } from "lucide-react";
import { C, Btn, fadeIn } from "./shared.jsx";

export default function Header({ lastUpdated, onRefresh, loading }) {
  return (
    <motion.header variants={fadeIn} initial="hidden" animate="show" style={{
      position: "sticky", top: 0, zIndex: 100, width: "100%",
      background: "rgba(28,26,20,0.96)",
      backdropFilter: "blur(28px) saturate(180%)",
      borderBottom: `1px solid ${C.border}`,
      boxShadow: "0 1px 0 rgba(212,174,69,0.08), 0 8px 32px rgba(0,0,0,0.4)",
    }}>
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "1px",
        background: `linear-gradient(90deg,transparent 0%,${C.borderHi} 40%,${C.gold} 50%,${C.borderHi} 60%,transparent 100%)`,
        opacity: 0.6,
      }} />
      <div style={{ maxWidth: 1340, margin: "0 auto", padding: "0 28px" }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <motion.div
              whileHover={{ rotate: [0, -8, 8, 0], transition: { duration: 0.5 } }}
              style={{
                width: 38, height: 38, borderRadius: 11,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: `linear-gradient(135deg,${C.gold},#8B6B35)`,
                boxShadow: `0 4px 16px rgba(212,174,69,0.35), inset 0 1px 0 rgba(255,255,255,0.15)`,
              }}
            >
              <LayoutDashboard size={17} color="#0F0E0B" />
            </motion.div>
            <div>
              <h1 style={{ color: C.textPri, fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: "1.02rem", lineHeight: 1.2, margin: 0, letterSpacing: "-0.01em" }}>
                SaaS Analytics
              </h1>
              <p style={{ color: C.textSec, fontSize: "0.66rem", fontFamily: "Poppins", margin: 0, letterSpacing: "0.04em" }}>
                Enterprise Intelligence Dashboard
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {lastUpdated && (
              <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 99, background: "rgba(212,174,69,0.08)", border: `1px solid ${C.border}` }}>
                <Clock size={11} color={C.textSec} />
                <span style={{ color: C.textSec, fontSize: "0.69rem", fontFamily: "Poppins" }}>{lastUpdated}</span>
              </motion.div>
            )}
            <Btn onClick={onRefresh} loading={loading} icon={RefreshCw} variant="outline">Refresh</Btn>
          </div>
        </div>
      </div>
    </motion.header>
  );
}