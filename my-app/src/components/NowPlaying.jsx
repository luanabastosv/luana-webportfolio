import { useEffect, useState } from "react";

const REFRESH_MS = 30000;

// "What I'm listening to": small inline item fed by /api/now-playing (Spotify)
function NowPlaying() {
  const [track, setTrack] = useState(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch("/api/now-playing?t=" + Date.now(), { cache: "no-store" });
        const data = await res.json();
        if (alive) setTrack(data?.title ? data : null);
      } catch {
        if (alive) setTrack(null);
      }
    }
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const playing = track?.type === "now-playing";
  const Tag = track?.url ? "a" : "div";
  const linkProps = track?.url ? { href: track.url, target: "_blank", rel: "noreferrer" } : {};
  const label = track ? (playing ? "listening to" : "last played") : "spotify";
  const text = track ? `${track.title} — ${track.artist}` : "offline";

  return (
    <Tag className={`now-playing${playing ? " is-playing" : ""}`} {...linkProps}>
      <span className="np-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span className="np-label">{label}</span>
      <span className="np-track">{text}</span>
    </Tag>
  );
}

export default NowPlaying;
