import React, { useEffect, useRef } from "react";
import LivePreview from "./LivePreview.jsx";
import FocusOverlay from "./FocusOverlay.jsx";

export default function ReadMode({
  open,
  onClose,
  tokens,
  textColor,
  focusEnabled,
  setFocusEnabled,
  focusBandHeight,
  setFocusBandHeight,
  accentColor,
  spacing,
  setSpacing,
  spacingPresets,
  t,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#0B1020",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
      }}
      role="dialog"
      aria-modal="true"
    >
      {/* Top bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          borderBottom: "1px solid rgba(255,255,255,0.10)",
          color: "white",
        }}
      >
        <div style={{ fontWeight: 800 }}>{t.readModeTitle}</div>

        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
                {t.spacing}:
                <select
                    value={spacing}
                    onChange={(e) => setSpacing(e.target.value)}
                    style={{ padding: "4px", borderRadius: "6px" }}
                >
                    <option value="compact">{t.compact}</option>
                    <option value="comfort">{t.comfort}</option>
                    <option value="clarity">{t.clarity}</option>
                </select>
            </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
            <input
              type="checkbox"
              checked={focusEnabled}
              onChange={(e) => setFocusEnabled(e.target.checked)}
            />
            {t.focusMode}
          </label>

          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}>
            {t.band}:
            <input
              type="range"
              min={32}
              max={140}
              value={focusBandHeight}
              onChange={(e) => setFocusBandHeight(Number(e.target.value))}
            />
            <span style={{ opacity: 0.85 }}>{focusBandHeight}px</span>
          </label>

          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.18)",
              color: "white",
              padding: "8px 10px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 800,
            }}
          >
            {t.close} (Esc)
          </button>
        </div>
      </div>

      {/* Reading area */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center", overflow: "auto" }}>
        <div
          ref={containerRef}
          style={{
            position: "relative",
            width: "min(1100px, 94vw)",
            margin: "18px auto",
            background: "white",
            borderRadius: 14,
            padding: "18px 18px 40px 18px",
          }}
        >
        <LivePreview
            tokens={tokens}
            textColor={textColor}
            spacing={spacingPresets[spacing]}
        />
          <FocusOverlay
            enabled={focusEnabled}
            bandHeight={focusBandHeight}
            dimOpacity={0.38}
            containerRef={containerRef}
            accentColor={accentColor}
            lockedLabel={t.locked}
            unlockedLabel={t.lock}
          />
        </div>
      </div>
    </div>
  );
}