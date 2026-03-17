import React, { useEffect, useMemo, useRef, useState } from "react";
import LivePreview from "./components/LivePreview.jsx";
import ReadMode from "./components/ReadMode.jsx";
import { createTokens } from "./formatter/formatterEngine.js";
import { useDebouncedValue } from "./hooks/useDebouncedValue.js";
import Toast from "./components/Toast.jsx";
import InlineBanner from "./components/InlineBanner.jsx";
import FocusOverlay from "./components/FocusOverlay.jsx";

const SUPPORTED_LANGS = ["tr", "en", "de", "es", "fr"];
const MAX_CHARS = 5000;
const LS_KEY = "df_lang";

const spacingPresets = {
  compact: { lineHeight: 1.4, wordSpacing: "0px", letterSpacing: "0px" },
  comfort: { lineHeight: 1.7, wordSpacing: "2px", letterSpacing: "0.3px" },
  clarity: { lineHeight: 1.9, wordSpacing: "4px", letterSpacing: "0.6px" },
};

const translations = {
  tr: {
    title: "Dyslexia Format 🧠",
    subtitle:
      "Metni daha okunabilir hale getir. Bionic vurgu, odak bandı ve daha rahat okuma düzeni tek ekranda.",
    lang: "Dil",
    theme: "Tema Rengi",
    preview: "Canlı Önizleme 👀",
    placeholder: "Metninizi buraya yazın...",
    chars: "Karakter",
    formatting: "formatlanıyor…",
    undo: "Geri Al",
    focusMode: "Odak Modu",
    band: "Bant",
    hint: "(Fare ile hareket / ↑ ↓)",
    spacing: "Aralık",
    compact: "Kompakt",
    comfort: "Rahat",
    clarity: "Netlik",
    readModeBtn: "📖 Okuma Modu",
    readModeTitle: "Okuma Modu",
    close: "Kapat",
    lock: "Kilitle",
    locked: "Kilitli",
    inputTitle: "Metin Girişi",
    inputHelp: "Metninizi yazın veya yapıştırın. Önizleme otomatik oluşur.",
    controlsTitle: "Kontroller",
    toolsTitle: "Hızlı Araçlar",
    previewTitle: "Önizleme",
    previewHelp: "Sağ tarafta biçimlendirilmiş görünüm yer alır.",
    insertDemo: "Demo Metin",
    clear: "Temizle",
    copy: "Metni Kopyala",
    copied: "Metin panoya kopyalandı.",
    statusReady: "Hazır",
    statusFormatting: "Biçimlendiriliyor",
    alerts: {
      limitReached: "5000 karakter limitine ulaştın. Daha fazla metin eklenemez.",
      clipped: (n) => `Metin limit nedeniyle kırpıldı. +${n} karakter eklendi.`,
    },
    themeOptions: { dark: "Klasik Koyu", purple: "Disleksi Moru", blue: "Yumuşak Mavi" },
    demoText:
      "Disleksi yaşayan öğrenciler için metnin görsel düzeni büyük fark yaratabilir. Kelime başlarının vurgulanması ve satır takibini kolaylaştıran bir yapı, okuma sürecini daha rahat hale getirebilir.",
  },
  en: {
    title: "Dyslexia Format 🧠",
    subtitle:
      "Make text easier to read with bionic emphasis, focus band support and a calmer reading layout.",
    lang: "Language",
    theme: "Theme Color",
    preview: "Live Preview 👀",
    placeholder: "Type or paste your text here...",
    chars: "Characters",
    formatting: "formatting…",
    undo: "Undo",
    focusMode: "Focus Mode",
    band: "Band",
    hint: "(Mouse move / ↑ ↓)",
    spacing: "Spacing",
    compact: "Compact",
    comfort: "Comfort",
    clarity: "Clarity",
    readModeBtn: "📖 Read Mode",
    readModeTitle: "Read Mode",
    close: "Close",
    lock: "Lock",
    locked: "Locked",
    inputTitle: "Text Input",
    inputHelp: "Type or paste text. Preview updates automatically.",
    controlsTitle: "Controls",
    toolsTitle: "Quick Tools",
    previewTitle: "Preview",
    previewHelp: "Your formatted reading view appears on the right.",
    insertDemo: "Insert Demo",
    clear: "Clear",
    copy: "Copy Text",
    copied: "Text copied to clipboard.",
    statusReady: "Ready",
    statusFormatting: "Formatting",
    alerts: {
      limitReached: "You reached the 5000 character limit. You can't add more text.",
      clipped: (n) => `Text was clipped due to the limit. +${n} characters added.`,
    },
    themeOptions: { dark: "Classic Dark", purple: "Dyslexia Purple", blue: "Soft Blue" },
    demoText:
      "For students with dyslexia, the visual structure of text can make a major difference. Emphasizing the beginnings of words and improving line tracking can create a calmer reading experience.",
  },
  de: {
    title: "Dyslexia Format 🧠",
    subtitle:
      "Text leichter lesbar machen – mit bionischer Hervorhebung, Fokusband und ruhigerem Leselayout.",
    lang: "Sprache",
    theme: "Themafarbe",
    preview: "Live-Vorschau 👀",
    placeholder: "Text hier eingeben oder einfügen...",
    chars: "Zeichen",
    formatting: "wird formatiert…",
    undo: "Rückgängig",
    focusMode: "Fokusmodus",
    band: "Band",
    hint: "(Maus bewegen / ↑ ↓)",
    spacing: "Abstand",
    compact: "Kompakt",
    comfort: "Komfort",
    clarity: "Klarheit",
    readModeBtn: "📖 Lesemodus",
    readModeTitle: "Lesemodus",
    close: "Schließen",
    lock: "Fixieren",
    locked: "Fixiert",
    inputTitle: "Texteingabe",
    inputHelp: "Text eingeben oder einfügen. Die Vorschau aktualisiert sich automatisch.",
    controlsTitle: "Steuerung",
    toolsTitle: "Schnellwerkzeuge",
    previewTitle: "Vorschau",
    previewHelp: "Rechts erscheint die formatierte Leseansicht.",
    insertDemo: "Demo einfügen",
    clear: "Leeren",
    copy: "Text kopieren",
    copied: "Text in die Zwischenablage kopiert.",
    statusReady: "Bereit",
    statusFormatting: "Formatiert",
    alerts: {
      limitReached: "Du hast das Limit von 5000 Zeichen erreicht. Es kann kein weiterer Text hinzugefügt werden.",
      clipped: (n) => `Text wurde aufgrund des Limits gekürzt. +${n} Zeichen hinzugefügt.`,
    },
    themeOptions: { dark: "Klassisch Dunkel", purple: "Dyslexie Lila", blue: "Sanftes Blau" },
    demoText:
      "Für Schülerinnen und Schüler mit Dyslexie kann die visuelle Struktur eines Textes einen großen Unterschied machen. Hervorgehobene Wortanfänge und bessere Zeilenführung unterstützen das Lesen.",
  },
  es: {
    title: "Dyslexia Format 🧠",
    subtitle:
      "Haz que el texto sea más fácil de leer con énfasis biónico, banda de enfoque y una disposición más cómoda.",
    lang: "Idioma",
    theme: "Color del tema",
    preview: "Vista previa 👀",
    placeholder: "Escribe o pega tu texto aquí...",
    chars: "Caracteres",
    formatting: "formateando…",
    undo: "Deshacer",
    focusMode: "Modo enfoque",
    band: "Banda",
    hint: "(Mover mouse / ↑ ↓)",
    spacing: "Espaciado",
    compact: "Compacto",
    comfort: "Cómodo",
    clarity: "Claridad",
    readModeBtn: "📖 Modo lectura",
    readModeTitle: "Modo lectura",
    close: "Cerrar",
    lock: "Fijar",
    locked: "Fijado",
    inputTitle: "Entrada de texto",
    inputHelp: "Escribe o pega texto. La vista previa se actualiza automáticamente.",
    controlsTitle: "Controles",
    toolsTitle: "Herramientas rápidas",
    previewTitle: "Vista previa",
    previewHelp: "A la derecha aparece la vista de lectura formateada.",
    insertDemo: "Insertar demo",
    clear: "Limpiar",
    copy: "Copiar texto",
    copied: "Texto copiado al portapapeles.",
    statusReady: "Listo",
    statusFormatting: "Formateando",
    alerts: {
      limitReached: "Has alcanzado el límite de 5000 caracteres. No puedes añadir más texto.",
      clipped: (n) => `El texto se recortó por el límite. +${n} caracteres añadidos.`,
    },
    themeOptions: { dark: "Oscuro Clásico", purple: "Púrpura Dislexia", blue: "Azul Suave" },
    demoText:
      "Para los estudiantes con dislexia, la estructura visual del texto puede marcar una gran diferencia. Resaltar el inicio de las palabras y facilitar el seguimiento de líneas puede mejorar la lectura.",
  },
  fr: {
    title: "Dyslexia Format 🧠",
    subtitle:
      "Rendez le texte plus facile à lire grâce à l’accentuation bionique, à la bande de focus et à une mise en page plus apaisée.",
    lang: "Langue",
    theme: "Couleur du thème",
    preview: "Aperçu en direct 👀",
    placeholder: "Saisissez ou collez votre texte ici...",
    chars: "Caractères",
    formatting: "mise en forme…",
    undo: "Annuler",
    focusMode: "Mode focus",
    band: "Bande",
    hint: "(Bouger souris / ↑ ↓)",
    spacing: "Espacement",
    compact: "Compact",
    comfort: "Confort",
    clarity: "Clarté",
    readModeBtn: "📖 Mode lecture",
    readModeTitle: "Mode lecture",
    close: "Fermer",
    lock: "Verrouiller",
    locked: "Verrouillé",
    inputTitle: "Saisie du texte",
    inputHelp: "Saisissez ou collez du texte. L’aperçu se met à jour automatiquement.",
    controlsTitle: "Contrôles",
    toolsTitle: "Outils rapides",
    previewTitle: "Aperçu",
    previewHelp: "La version formatée apparaît à droite.",
    insertDemo: "Insérer une démo",
    clear: "Effacer",
    copy: "Copier le texte",
    copied: "Texte copié dans le presse-papiers.",
    statusReady: "Prêt",
    statusFormatting: "Mise en forme",
    alerts: {
      limitReached: "Vous avez atteint la limite de 5000 caractères. Vous ne pouvez pas ajouter plus de texte.",
      clipped: (n) => `Le texte a été tronqué à cause de la limite. +${n} caractères ajoutés.`,
    },
    themeOptions: { dark: "Sombre Classique", purple: "Violet Dyslexie", blue: "Bleu Doux" },
    demoText:
      "Pour les élèves dyslexiques, la structure visuelle du texte peut faire une grande différence. Mettre en valeur le début des mots et faciliter le suivi des lignes peut améliorer la lecture.",
  },
};

function detectInitialLang() {
  const saved = localStorage.getItem(LS_KEY);
  if (saved && SUPPORTED_LANGS.includes(saved)) return saved;

  const langs = Array.isArray(navigator.languages) ? navigator.languages : [];
  for (const l of langs) {
    const code = String(l || "").slice(0, 2).toLowerCase();
    if (SUPPORTED_LANGS.includes(code)) return code;
  }

  const fallback = String(navigator.language || "en").slice(0, 2).toLowerCase();
  return SUPPORTED_LANGS.includes(fallback) ? fallback : "en";
}

function Panel({ title, subtitle, right, children }) {
  return (
    <section
      style={{
        background: "rgba(255,255,255,0.82)",
        border: "1px solid rgba(148,163,184,0.22)",
        borderRadius: 24,
        padding: 20,
        boxShadow: "0 18px 45px rgba(15,23,42,0.08)",
        backdropFilter: "blur(14px)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          marginBottom: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                fontSize: 13,
                color: "#64748b",
                marginTop: 6,
                lineHeight: 1.45,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
        {right ? <div>{right}</div> : null}
      </div>
      {children}
    </section>
  );
}

function SmallStat({ label, value, accent }) {
  return (
    <div
      style={{
        flex: "1 1 180px",
        minWidth: 160,
        padding: "14px 16px",
        borderRadius: 18,
        background: "rgba(255,255,255,0.72)",
        border: "1px solid rgba(148,163,184,0.22)",
        boxShadow: "0 10px 30px rgba(15,23,42,0.05)",
      }}
    >
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>{label}</div>
      <div style={{ fontWeight: 800, fontSize: 18, color: accent }}>{value}</div>
    </div>
  );
}

function SelectField({ label, value, onChange, children }) {
  return (
    <label style={{ display: "grid", gap: 8, minWidth: 180 }}>
      <span style={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>{label}</span>
      <select
        value={value}
        onChange={onChange}
        style={{
          minHeight: 44,
          borderRadius: 14,
          border: "1px solid rgba(148,163,184,0.32)",
          background: "white",
          padding: "0 12px",
          fontSize: 14,
          color: "#0f172a",
          outline: "none",
          boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
        }}
      >
        {children}
      </select>
    </label>
  );
}

export default function App() {
  const [inputText, setInputText] = useState("");
  const [appLang, setAppLang] = useState("en");
  const [themeColor, setThemeColor] = useState("#2B6CB0");

  const [toast, setToast] = useState({ message: "", type: "info" });
  const [banner, setBanner] = useState({ message: "", type: "warning" });

  const [undoState, setUndoState] = useState({ prevText: "", canUndo: false });

  const [focusEnabled, setFocusEnabled] = useState(false);
  const [focusBandHeight, setFocusBandHeight] = useState(56);
  const previewRef = useRef(null);

  const [spacing, setSpacing] = useState("comfort");
  const [readMode, setReadMode] = useState(false);

  useEffect(() => {
    setAppLang(detectInitialLang());
  }, []);

  useEffect(() => {
    if (SUPPORTED_LANGS.includes(appLang)) localStorage.setItem(LS_KEY, appLang);
  }, [appLang]);

  const t = translations[appLang] || translations.en;

  const debouncedText = useDebouncedValue(inputText, 120);

  const tokens = useMemo(
    () => createTokens(debouncedText, appLang, themeColor),
    [debouncedText, appLang, themeColor]
  );

  const isFormatting = debouncedText !== inputText;
  const isOverLimit = inputText.length > MAX_CHARS;
  const counterColor = isOverLimit ? "#dc2626" : "#64748b";

  const clearToast = () => setToast({ message: "", type: "info" });

  const doUndo = () => {
    if (!undoState.canUndo) return;
    setInputText(undoState.prevText);
    setUndoState({ prevText: "", canUndo: false });
    setToast({ message: "✓ " + t.undo, type: "success" });
  };

  const insertDemoText = () => {
    setInputText(t.demoText);
    setBanner({ message: "", type: "warning" });
  };

  const clearText = () => {
    setUndoState({ prevText: inputText, canUndo: !!inputText });
    setInputText("");
    setBanner({ message: "", type: "warning" });
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(inputText);
      setToast({ message: t.copied, type: "success" });
    } catch {
      setToast({ message: "Copy failed.", type: "error" });
    }
  };

  const borderValue = isOverLimit
    ? "2px solid #ef4444"
    : "1px solid rgba(148,163,184,0.28)";

  const appBg = {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top left, rgba(59,130,246,0.15), transparent 24%), radial-gradient(circle at 90% 10%, rgba(139,92,246,0.14), transparent 22%), linear-gradient(180deg, #eef4ff 0%, #f8fbff 48%, #f6f8fc 100%)",
    padding: "28px 16px 48px",
    boxSizing: "border-box",
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  };

  const shellStyle = {
    maxWidth: 1280,
    margin: "0 auto",
  };

  const heroStyle = {
    position: "relative",
    overflow: "hidden",
    background:
      "linear-gradient(135deg, rgba(15,23,42,0.96), rgba(37,99,235,0.88) 55%, rgba(109,40,217,0.88))",
    color: "white",
    borderRadius: 32,
    padding: "28px 24px",
    boxShadow: "0 30px 80px rgba(30,41,59,0.22)",
    border: "1px solid rgba(255,255,255,0.12)",
    marginBottom: 24,
  };

  const heroGlow = {
    position: "absolute",
    inset: "auto -10% -30% auto",
    width: 320,
    height: 320,
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(255,255,255,0.22), transparent 65%)",
    pointerEvents: "none",
  };

  const heroGrid = {
    display: "grid",
    gridTemplateColumns: "1.2fr 0.8fr",
    gap: 20,
    alignItems: "start",
  };

  const mainGrid = {
    display: "grid",
    gridTemplateColumns: "minmax(340px, 0.92fr) minmax(360px, 1.08fr)",
    gap: 24,
    alignItems: "start",
  };

  const cardButton = {
    minHeight: 42,
    borderRadius: 12,
    border: "1px solid rgba(148,163,184,0.24)",
    background: "white",
    padding: "0 14px",
    fontWeight: 700,
    color: "#0f172a",
    cursor: "pointer",
    boxShadow: "0 1px 2px rgba(15,23,42,0.03)",
  };

  return (
    <div style={appBg}>
      <div style={shellStyle}>
        <header style={heroStyle}>
          <div style={heroGlow} />
          <div style={heroGrid}>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#7dd3fc",
                    boxShadow: "0 0 16px rgba(125,211,252,0.95)",
                  }}
                />
                Accessibility-first reading tool
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: "clamp(32px, 5vw, 56px)",
                  lineHeight: 1.02,
                  letterSpacing: "-0.04em",
                  fontWeight: 900,
                }}
              >
                {t.title}
              </h1>

              <p
                style={{
                  margin: "14px 0 0",
                  maxWidth: 760,
                  fontSize: 17,
                  lineHeight: 1.7,
                  color: "rgba(255,255,255,0.82)",
                }}
              >
                {t.subtitle}
              </p>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  marginTop: 20,
                }}
              >
                <button
                  onClick={() => setReadMode(true)}
                  style={{
                    minHeight: 48,
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.15)",
                    background: "white",
                    color: "#0f172a",
                    padding: "0 18px",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 10px 25px rgba(255,255,255,0.12)",
                  }}
                >
                  {t.readModeBtn}
                </button>

                <button
                  onClick={insertDemoText}
                  style={{
                    minHeight: 48,
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "rgba(255,255,255,0.10)",
                    color: "white",
                    padding: "0 18px",
                    fontWeight: 800,
                    cursor: "pointer",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  {t.insertDemo}
                </button>
              </div>
            </div>

            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexWrap: "wrap",
                gap: 14,
                alignSelf: "stretch",
                alignContent: "start",
              }}
            >
              <SmallStat
                label={t.chars}
                value={`${inputText.length} / ${MAX_CHARS}`}
                accent={isOverLimit ? "#fecaca" : "#ffffff"}
              />
              <SmallStat
                label="Status"
                value={isFormatting ? t.statusFormatting : t.statusReady}
                accent="#bfdbfe"
              />
              <SmallStat label={t.spacing} value={t[spacing]} accent="#c4b5fd" />
            </div>
          </div>
        </header>

        <div style={mainGrid}>
          <div style={{ display: "grid", gap: 24 }}>
            <Panel title={t.inputTitle} subtitle={t.inputHelp}>
              <textarea
                style={{
                  width: "100%",
                  minHeight: 260,
                  padding: 18,
                  fontSize: 16,
                  lineHeight: 1.7,
                  borderRadius: 18,
                  border: borderValue,
                  boxSizing: "border-box",
                  resize: "vertical",
                  background: "#ffffff",
                  color: "#0f172a",
                  outline: "none",
                  boxShadow: "inset 0 1px 2px rgba(15,23,42,0.03)",
                }}
                placeholder={t.placeholder}
                value={inputText}
                spellCheck={false}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v.length <= MAX_CHARS) {
                    setInputText(v);
                    if (banner.message) setBanner({ message: "", type: "warning" });
                  } else {
                    setBanner({ message: t.alerts.limitReached, type: "warning" });
                  }
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  const before = inputText;
                  const allowed = MAX_CHARS - before.length;

                  if (allowed <= 0) {
                    e.preventDefault();
                    setBanner({ message: t.alerts.limitReached, type: "warning" });
                    setToast({ message: t.alerts.limitReached, type: "error" });
                    return;
                  }

                  if (pasted.length > allowed) {
                    e.preventDefault();
                    setUndoState({ prevText: before, canUndo: true });

                    const clipped = pasted.slice(0, allowed);
                    setInputText(before + clipped);

                    setToast({ message: t.alerts.clipped(allowed), type: "success" });
                  } else {
                    if (banner.message) setBanner({ message: "", type: "warning" });
                  }
                }}
              />

              <InlineBanner
                message={banner.message}
                type={banner.type}
                onClose={() => setBanner({ message: "", type: "warning" })}
              />

              <div
                style={{
                  marginTop: 14,
                  display: "flex",
                  gap: 10,
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    color: counterColor,
                    fontWeight: 700,
                  }}
                >
                  {t.chars}: {inputText.length} / {MAX_CHARS}
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button onClick={insertDemoText} style={cardButton}>
                    {t.insertDemo}
                  </button>
                  <button onClick={copyText} style={cardButton} disabled={!inputText}>
                    {t.copy}
                  </button>
                  <button
                    onClick={clearText}
                    style={cardButton}
                    disabled={!inputText}
                  >
                    {t.clear}
                  </button>
                </div>
              </div>
            </Panel>

            <Panel title={t.controlsTitle} subtitle={t.hint}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 14,
                }}
              >
                <SelectField
                  label={t.lang}
                  value={appLang}
                  onChange={(e) => setAppLang(e.target.value)}
                >
                  <option value="tr">🇹🇷 Türkçe</option>
                  <option value="en">🇬🇧 English</option>
                  <option value="de">🇩🇪 Deutsch</option>
                  <option value="es">🇪🇸 Español</option>
                  <option value="fr">🇫🇷 Français</option>
                </SelectField>

                <SelectField
                  label={t.theme}
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                >
                  <option value="#1A202C">{t.themeOptions.dark}</option>
                  <option value="#8b3dff">{t.themeOptions.purple}</option>
                  <option value="#2B6CB0">{t.themeOptions.blue}</option>
                </SelectField>

                <SelectField
                  label={t.spacing}
                  value={spacing}
                  onChange={(e) => setSpacing(e.target.value)}
                >
                  <option value="compact">{t.compact}</option>
                  <option value="comfort">{t.comfort}</option>
                  <option value="clarity">{t.clarity}</option>
                </SelectField>
              </div>

              <div
                style={{
                  marginTop: 18,
                  display: "grid",
                  gap: 16,
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontWeight: 700,
                    color: "#334155",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={focusEnabled}
                    onChange={(e) => setFocusEnabled(e.target.checked)}
                  />
                  {t.focusMode}
                </label>

                <div
                  style={{
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontWeight: 700, color: "#334155" }}>
                      {t.band}
                    </span>
                    <span style={{ fontSize: 13, color: "#64748b" }}>
                      {focusBandHeight}px
                    </span>
                  </div>

                  <input
                    type="range"
                    min={32}
                    max={140}
                    value={focusBandHeight}
                    onChange={(e) => setFocusBandHeight(Number(e.target.value))}
                  />
                </div>
              </div>
            </Panel>
          </div>

          <div style={{ display: "grid", gap: 24 }}>
            <Panel
              title={t.previewTitle}
              subtitle={t.previewHelp}
              right={
                <button
                  onClick={() => setReadMode(true)}
                  style={{
                    minHeight: 42,
                    borderRadius: 12,
                    border: "1px solid rgba(37,99,235,0.18)",
                    background: "linear-gradient(135deg, #eff6ff, #dbeafe)",
                    padding: "0 14px",
                    fontWeight: 800,
                    color: "#1d4ed8",
                    cursor: "pointer",
                  }}
                >
                  {t.readModeBtn}
                </button>
              }
            >
              {isFormatting ? (
                <div
                  style={{
                    fontSize: 13,
                    color: "#64748b",
                    marginBottom: 10,
                    fontWeight: 600,
                  }}
                >
                  {t.formatting}
                </div>
              ) : null}

              <div
                ref={previewRef}
                style={{
                  position: "relative",
                  borderRadius: 18,
                  overflow: "hidden",
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.72), rgba(248,250,252,0.96))",
                  border: "1px solid rgba(148,163,184,0.22)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6)",
                }}
              >
                <LivePreview
                  tokens={tokens}
                  textColor={themeColor}
                  spacing={spacingPresets[spacing]}
                />
                <FocusOverlay
                  enabled={focusEnabled}
                  bandHeight={focusBandHeight}
                  dimOpacity={0.45}
                  containerRef={previewRef}
                  accentColor={themeColor}
                  lockedLabel={t.locked}
                  unlockedLabel={t.lock}
                />
              </div>
            </Panel>

            <Panel title={t.toolsTitle} subtitle="Live preview + reading assistance">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "linear-gradient(180deg, #f8fafc, #ffffff)",
                    border: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>
                    Mode
                  </div>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>
                    {focusEnabled ? t.focusMode : t.preview}
                  </div>
                </div>

                <div
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "linear-gradient(180deg, #f8fafc, #ffffff)",
                    border: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>
                    Theme
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: "50%",
                        background: themeColor,
                        boxShadow: "0 0 0 3px rgba(148,163,184,0.15)",
                      }}
                    />
                    <span style={{ fontWeight: 800, color: "#0f172a" }}>{themeColor}</span>
                  </div>
                </div>

                <div
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    background: "linear-gradient(180deg, #f8fafc, #ffffff)",
                    border: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  <div style={{ fontSize: 13, color: "#64748b", marginBottom: 8 }}>
                    Spacing
                  </div>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>{t[spacing]}</div>
                </div>
              </div>
            </Panel>
          </div>
        </div>

        <ReadMode
          open={readMode}
          onClose={() => setReadMode(false)}
          tokens={tokens}
          textColor={themeColor}
          focusEnabled={focusEnabled}
          setFocusEnabled={setFocusEnabled}
          focusBandHeight={focusBandHeight}
          setFocusBandHeight={setFocusBandHeight}
          accentColor={themeColor}
          spacing={spacing}
          setSpacing={setSpacing}
          spacingPresets={spacingPresets}
          t={t}
        />

        <Toast
          message={toast.message}
          type={toast.type}
          onClose={clearToast}
          durationMs={undoState.canUndo ? 999999 : 2800}
          actionLabel={undoState.canUndo ? t.undo : undefined}
          onAction={undoState.canUndo ? doUndo : undefined}
          sticky={undoState.canUndo}
        />
      </div>
    </div>
  );
}