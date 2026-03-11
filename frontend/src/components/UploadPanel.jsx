// UploadPanel.jsx — CSV upload with success/error feedback & auto dashboard reload
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, CheckCircle, AlertTriangle, X } from "lucide-react";
import { C, fadeUp, Card } from "./shared.jsx";

export default function UploadPanel({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus]       = useState(null); // null | "success" | "error"
  const [message, setMessage]     = useState("");
  const [dragging, setDragging]   = useState(false);
  const fileRef = useRef(null);
  const timerRef = useRef(null);

  const resetStatus = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStatus(null), 3000);
  }, []);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    if (!file.name.endsWith(".csv")) {
      setStatus("error");
      setMessage("Only CSV files are accepted.");
      resetStatus();
      return;
    }

    setUploading(true);
    setStatus(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);

      setStatus("success");
      setMessage("Dataset uploaded successfully. Refreshing analytics…");
      resetStatus();

      // Auto-reload dashboard
      if (onUploadSuccess) onUploadSuccess();
    } catch (e) {
      setStatus("error");
      setMessage(`Upload failed. Please check CSV format. (${e.message})`);
      resetStatus();
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [onUploadSuccess, resetStatus]);

  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <motion.div variants={fadeUp}>
      <Card style={{ padding: "18px 24px" }}>
        {/* drop zone */}
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          style={{
            border: `2px dashed ${dragging ? C.gold : C.border}`,
            borderRadius: 14,
            padding: "22px 16px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            cursor: uploading ? "not-allowed" : "pointer",
            background: dragging ? "rgba(212,174,69,0.06)" : "transparent",
            transition: "border-color 0.2s, background 0.2s",
            opacity: uploading ? 0.6 : 1,
          }}
        >
          {uploading ? (
            <div style={{ width: 24, height: 24, border: `2px solid ${C.gold}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
          ) : (
            <UploadCloud size={22} color={C.gold} />
          )}
          <p style={{ fontSize: "0.78rem", color: C.textSec, textAlign: "center" }}>
            {uploading ? "Uploading…" : "Drop CSV here or click to browse"}
          </p>
          <p style={{ fontSize: "0.65rem", color: C.textDim }}>Accepted format: .csv</p>
        </div>

        <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }} onChange={onInputChange} />

        {/* status banner */}
        <AnimatePresence>
          {status && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -8, height: 0 }}
              style={{ overflow: "hidden", marginTop: 12 }}
            >
              <div style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "11px 14px",
                borderRadius: 11,
                background: status === "success" ? "rgba(90,168,152,0.09)" : "rgba(224,90,80,0.09)",
                border: `1px solid ${status === "success" ? "rgba(90,168,152,0.28)" : "rgba(224,90,80,0.28)"}`,
              }}>
                {status === "success"
                  ? <CheckCircle size={15} color={C.teal} style={{ flexShrink: 0, marginTop: 1 }} />
                  : <AlertTriangle size={15} color={C.rose} style={{ flexShrink: 0, marginTop: 1 }} />
                }
                <p style={{ fontSize: "0.74rem", color: status === "success" ? C.teal : C.rose, lineHeight: 1.5 }}>
                  {message}
                </p>
                <button
                  onClick={() => setStatus(null)}
                  style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}
                >
                  <X size={13} color={status === "success" ? C.teal : C.rose} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}