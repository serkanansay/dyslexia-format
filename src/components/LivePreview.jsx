import React from "react";

/**
 * tokens: [{ text, bold, boldLength, color }]
 * spacing: { lineHeight, wordSpacing, letterSpacing }
 */
export default function LivePreview({
  tokens = [],
  textColor = "#111827",
  spacing,
}) {
  const isEmpty = !tokens || tokens.length === 0;

  return (
    <div
      style={{
        position: "relative",
        padding: 24,
        minHeight: 260,
        fontSize: 20,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(248,250,252,0.98))",
        color: textColor,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        lineHeight: spacing?.lineHeight,
        wordSpacing: spacing?.wordSpacing,
        letterSpacing: spacing?.letterSpacing,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at top right, rgba(59,130,246,0.05), transparent 22%)",
        }}
      />

      {isEmpty ? (
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 212,
            textAlign: "center",
            color: "#94a3b8",
            fontSize: 16,
            lineHeight: 1.8,
            padding: "0 12px",
          }}
        >
          Your formatted preview will appear here.
        </div>
      ) : (
        <div style={{ position: "relative", zIndex: 1 }}>
          {tokens.map((t, i) => {
            if (!t.bold) {
              return (
                <span key={i} style={{ color: t.color || textColor }}>
                  {t.text}
                </span>
              );
            }

            const n = Math.max(0, Math.min(t.boldLength || 0, t.text.length));
            const first = t.text.slice(0, n);
            const rest = t.text.slice(n);

            return (
              <span key={i} style={{ color: t.color || textColor }}>
                <b
                  style={{
                    fontWeight: 800,
                    color: t.color || textColor,
                  }}
                >
                  {first}
                </b>
                {rest}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}