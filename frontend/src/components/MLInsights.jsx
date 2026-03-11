// MLInsights.jsx — ML model outputs: forecast, anomalies, customer segments
import { motion } from "framer-motion";
import { Brain, AlertOctagon, Users } from "lucide-react";
import { C, fmtINR, fmtPct, fadeUp, Card, SectionTitle } from "./shared.jsx";

// ─── ML Forecast ──────────────────────────────────────────────────────────────
function MLForecast({ ml_forecast }) {
  if (!ml_forecast) return null;
  const { prediction, accuracy } = ml_forecast;

  // accuracy is a decimal (e.g. 0.7175) → format as percentage
  const accuracyLabel = accuracy != null
    ? `${(accuracy * 100).toFixed(1)}% model confidence`
    : null;

  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Brain} title="ML Revenue Forecast" subtitle="Next-period prediction" color={C.violet} />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16, padding: "8px 0 4px" }}>
          <div>
            <p style={{ fontSize: "0.65rem", color: C.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Predicted Revenue</p>
            <p style={{ fontSize: "1.8rem", fontWeight: 700, color: C.violet, letterSpacing: "-0.02em" }}>
              {prediction != null ? fmtINR(prediction) : "—"}
            </p>
          </div>
          {accuracyLabel && (
            <div style={{ marginBottom: 6, padding: "5px 12px", borderRadius: 20, background: "rgba(155,127,232,0.12)", border: "1px solid rgba(155,127,232,0.25)" }}>
              <p style={{ fontSize: "0.72rem", color: C.violet, fontWeight: 600 }}>{accuracyLabel}</p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

// ─── Anomaly Detection ────────────────────────────────────────────────────────
function AnomalyDetection({ anomaly_detection }) {
  if (!anomaly_detection) return null;
  const items = Array.isArray(anomaly_detection)
    ? anomaly_detection
    : Object.entries(anomaly_detection).map(([label, value]) => ({ label, value }));

  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={AlertOctagon} title="Anomaly Detection" subtitle="Unusual revenue events flagged" color={C.rose} />
        {items.length === 0 ? (
          <p style={{ fontSize: "0.75rem", color: C.textDim, padding: "12px 0" }}>No anomalies detected ✓</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {items.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 9, background: "rgba(224,90,80,0.07)", border: "1px solid rgba(224,90,80,0.15)" }}>
                <span style={{ fontSize: "0.73rem", color: C.textSec }}>{item.label ?? item}</span>
                {item.value != null && <span style={{ fontSize: "0.73rem", fontWeight: 600, color: C.rose }}>{fmtINR(item.value)}</span>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// ─── Customer Segments ────────────────────────────────────────────────────────
function CustomerSegments({ customer_segments }) {
  if (!customer_segments) return null;
  const items = Array.isArray(customer_segments)
    ? customer_segments
    : Object.entries(customer_segments).map(([label, value]) => ({ label, value }));

  return (
    <motion.div variants={fadeUp}>
      <Card>
        <SectionTitle icon={Users} title="Customer Segments" subtitle="ML-derived cohort breakdown" color={C.teal} />
        {items.length === 0 ? (
          <p style={{ fontSize: "0.75rem", color: C.textDim, padding: "12px 0" }}>No segment data</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map((item, i) => {
              const total = items.reduce((s, x) => s + (x.value ?? 0), 0);
              const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
              return (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: "0.72rem", color: C.textSec }}>{item.label}</span>
                    <span style={{ fontSize: "0.72rem", fontWeight: 600, color: C.teal }}>{pct}%</span>
                  </div>
                  <div style={{ height: 5, borderRadius: 4, background: C.border }}>
                    <div style={{ height: "100%", borderRadius: 4, width: `${pct}%`, background: C.teal, opacity: 0.75 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// ─── MLInsights wrapper ───────────────────────────────────────────────────────
export default function MLInsights({ data }) {
  return (
    <motion.div variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 18 }}>
      <MLForecast        ml_forecast={data.ml_forecast} />
      <AnomalyDetection  anomaly_detection={data.anomaly_detection} />
      <CustomerSegments  customer_segments={data.customer_segments} />
    </motion.div>
  );
}