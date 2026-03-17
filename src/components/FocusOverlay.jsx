import React, { useEffect, useRef, useState } from "react";

function hexToRgba(hex, alpha = 1) {
  const h = hex.replace("#", "").trim();
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const int = parseInt(full, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function FocusOverlay({
  enabled,
  bandHeight = 56,
  dimOpacity = 0.55,
  containerRef,
  accentColor = "#2B6CB0",
  lockedLabel = "Locked",
  unlockedLabel = "Click to lock",
}) {
  const [y, setY] = useState(40);
  const [locked, setLocked] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setLocked(false);
      return;
    }

    const el = containerRef?.current;
    if (!el) return;

    const getLocalY = (clientY) => {
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.min(clientY - rect.top, rect.height));
    };

    const onMove = (e) => {
      if (locked) return;

      const nextY = getLocalY(e.clientY);

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => setY(nextY));
    };

    const onClick = (e) => {
      const target = e.target;

      if (target instanceof Element && target.closest("[data-focus-lock-toggle='true']")) {
        return;
      }

      const nextY = getLocalY(e.clientY);

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setY(nextY);
        setLocked(true);
      });
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("click", onClick);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("click", onClick);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, locked, containerRef]);

  useEffect(() => {
    if (!enabled) return;

    const onKey = (e) => {
      if (e.key === "ArrowUp") setY((v) => Math.max(0, v - 18));
      if (e.key === "ArrowDown") setY((v) => v + 18);
      if (e.key === "Enter") setLocked((v) => !v);
      if (e.key === "Escape") setLocked(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);

  if (!enabled) return null;

  const top = Math.max(0, y - bandHeight / 2);
  const bandBg = hexToRgba(accentColor, 0.1);
  const bandEdge = hexToRgba(accentColor, 0.9);
  const chipTop = top + 8;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 50,
      }}
      aria-hidden="true"
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: top,
          background: `rgba(0,0,0,${dimOpacity})`,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top,
          height: bandHeight,
          background: bandBg,
          borderTop: "2px solid " + bandEdge,
          borderBottom: "2px solid " + bandEdge,
          boxShadow: `0 0 0 1px ${hexToRgba(accentColor, 0.12)} inset`,
        }}
      />

      <button
        data-focus-lock-toggle="true"
        onClick={() => setLocked((v) => !v)}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top,
          height: bandHeight,
          pointerEvents: "auto",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          userSelect: "none",
          zIndex: 51,
        }}
        aria-label="Toggle focus lock"
        title={locked ? lockedLabel : unlockedLabel}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: top + bandHeight,
          bottom: 0,
          background: `rgba(0,0,0,${dimOpacity})`,
        }}
      />

      <button
        data-focus-lock-toggle="true"
        onClick={() => setLocked((v) => !v)}
        style={{
          position: "absolute",
          right: 12,
          top: chipTop,
          pointerEvents: "auto",
          padding: "6px 10px",
          borderRadius: 999,
          border: "1px solid rgba(0,0,0,0.15)",
          background: locked ? bandEdge : "rgba(255,255,255,0.92)",
          color: locked ? "white" : "#111827",
          cursor: "pointer",
          fontSize: 12,
          fontWeight: 800,
          boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
          userSelect: "none",
          zIndex: 52,
        }}
        title={locked ? "Unlock focus" : "Lock focus"}
      >
        {locked ? "🔒" : "🔓"}
      </button>
    </div>
  );
}