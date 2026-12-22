import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NowPlaying from "./NowPlaying";

function useClock(timeZone) {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return time;
}

// Top "system status" line: logo, year, Fortaleza clock, Spotify
function StatusLine() {
  const time = useClock("America/Fortaleza");

  return (
    <div className="status-line">
      <Link to="/" className="status-logo" aria-label="Luana Bastos, home">
        <svg viewBox="0 0 179 180" aria-hidden="true">
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M0 0 H31 V124 C31 140 36 147 48 147 H131 C141 147 147 140 147 128 V120 C147 111 141 106 132 106 H74 V31 H58 V0 H143 C160 0 178 18 178 47 V52 C178 72 172 86 164 92 C172 96 178 110 178 124 V130 C178 152 160 180 135 180 H48 C18 180 0 160 0 130 Z M106 32 H136 C143 32 147 38 147 46 V60 C147 68 142 73 135 73 H106 Z"
          />
        </svg>
      </Link>
      <span className="sl-portfolio" aria-hidden="true">portfolio // 2026</span>
      <span aria-hidden="true">FOR {time}</span>
      <NowPlaying />
    </div>
  );
}

export default StatusLine;
