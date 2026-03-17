import React from "react";

export default function InlineBanner({ message, type = "warning", onClose }) {
  if (!message) return null;

  const bg = type === "error" ? "#FEE2E2" : "#FEF3C7";
  const border = type === "error" ? "#EF4444" : "#F59E0B";
  const text = type === "error" ? "#991B1B" : "#92400E";

  return (
    <div
      style={{
        background: bg,
        border: "1px solid " + border,
        color: text,
        padding: "10px 12px",
        borderRadius: 10,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        marginTop: 10,
      }}
      role="alert"
    >
      <div style={{ fontWeight: 800, lineHeight: 1.2 }}>{type === "error" ? "!" : "⚠"}</div>
      <div style={{ flex: 1, fontSize: 13, lineHeight: 1.35 }}>{message}</div>
      {onClose && (
        <button
          onClick={onClose}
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
      )}
    </div>
  );
}