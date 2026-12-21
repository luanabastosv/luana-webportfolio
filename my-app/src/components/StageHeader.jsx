import { Link } from "react-router-dom";

// One-line header for the stage pages (no status line / vibe / menu):
// [logo]  ← back // title  ……  count ┃ cue label
// `right` replaces the scroll cue with custom content (e.g. prev/next)
function StageHeader({ title, onBack, cue, right }) {
  return (
    <header className="stage-head">
      <div className="stage-head-left">
        <Link to="/" className="stage-logo" aria-label="Luana Bastos, home">
          <svg viewBox="0 0 179 180" aria-hidden="true">
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M0 0 H31 V124 C31 140 36 147 48 147 H131 C141 147 147 140 147 128 V120 C147 111 141 106 132 106 H74 V31 H58 V0 H143 C160 0 178 18 178 47 V52 C178 72 172 86 164 92 C172 96 178 110 178 124 V130 C178 152 160 180 135 180 H48 C18 180 0 160 0 130 Z M106 32 H136 C143 32 147 38 147 46 V60 C147 68 142 73 135 73 H106 Z"
            />
          </svg>
        </Link>
        <span className="stage-crumb">
          <button className="stage-back" onClick={onBack} aria-label="Back">
            ←<span className="back-word"> back</span>
          </button>
          <span className="stage-sep" aria-hidden="true">//</span>
          <h1 className="stage-title">{title}</h1>
        </span>
      </div>

      {right}
      {!right && cue && (
        <button className="stage-hint" onClick={cue.onClick} aria-label={cue.ariaLabel}>
          {cue.count && <span className="hint-count">{cue.count}</span>}
          <span className="hint-track" aria-hidden="true" />
          <span className="hint-icon" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" /></svg></span>
          <span className="hint-label">
            <span className="hint-desktop">{cue.label}</span>
            <span className="hint-touch">{cue.touchLabel ?? "Swipe"}</span>
          </span>
        </button>
      )}
    </header>
  );
}

export default StageHeader;
