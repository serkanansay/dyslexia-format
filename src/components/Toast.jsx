import React, { useEffect } from "react";

export default function Toast({
  message,
  type = "info",
  onClose,
  durationMs = 2800,
  actionLabel,
  onAction,
  sticky = false,
}) {
  useEffect(() => {
    if (!message) return;
    if (sticky) return;
    const t = setTimeout(() => onClose?.(), durationMs);
    return () => clearTimeout(t);
  }, [message, durationMs, onClose]);

  if (!message) return null;

  const bg =
    type === "error" ? "#FEE2E2" :
    type === "success" ? "#DCFCE7" :
    "#E0F2FE";

  const border =
    type === "error" ? "#EF4444" :
    type === "success" ? "#22C55E" :
    "#3B82F6";

  const text =
    type === "error" ? "#991B1B" :
    type === "success" ? "#166534" :
    "#1E3A8A";

  const actionBg =
    type === "error" ? "#FCA5A5" :
    type === "success" ? "#86EFAC" :
    "#93C5FD";

  return (
    <div
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        maxWidth: 460,
        background: bg,
        border: "1px solid " + border,
        color: text,
        padding: "10px 12px",
        borderRadius: 10,
        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
        zIndex: 9999,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
      }}
      role="status"
      aria-live="polite"
    >
      <div style={{ fontWeight: 800, lineHeight: 1.2 }}>
        {type === "error" ? "!" : type === "success" ? "✓" : "i"}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, lineHeight: 1.35 }}>{message}</div>

        {actionLabel && onAction && (
          <button
            onClick={() => onAction()}
            style={{
              marginTop: 8,
              border: "none",
              background: actionBg,
              cursor: "pointer",
              color: "#111827",
              fontSize: 12,
              fontWeight: 700,
              padding: "6px 10px",
              borderRadius: 8,
            }}
          >
            {actionLabel}
          </button>
        )}
      </div>

      <button
        onClick={() => onClose?.()}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          color: text,
          fontSize: 16,
          lineHeight: 1,
          padding: 0,
        }}
        aria-label="Close"
        title="Close"
      >
        ×
      </button>
    </div>
  );
}