import { useEffect, useRef, useState } from "react";
const api = "https://lidyi.com/config/";
const stream = "https://lidyi.com/radio/";
const file = (path) => path.split("/").pop();
async function get(url, signal) {
  const response = await fetch(url, { signal, cache: "no-store" });
  if (!response.ok) throw Error(response.status);
  return response;
}
export default function Radio({ t }) {
  const audio = useRef(null);
  const retry = useRef();
  const attempts = useRef(0);
  useEffect(() => () => clearTimeout(retry.current), []);
  function startStream() {
    clearTimeout(retry.current);
    audio.current.src = stream + "stream.mp3?nocache=" + Date.now();
    audio.current.play().catch((err) => {
      if (err.name !== "AbortError") setError(true);
    });
  }
  const [songs, setSongs] = useState([]);
  const [query, search] = useState("");
  const [status, setStatus] = useState({});
  const [track, setTrack] = useState(null);
  const [libraryError, setLibraryError] = useState(false);
  const [message, notify] = useState("");
  const [playing, play] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    async function refresh() {
      try {
        const data = Object.fromEntries(
          await (await get(api + "status", signal)).json(),
        );
        setStatus({ ...data, queue: JSON.parse(data.queue || "[]") });
      } catch {
        if (!signal.aborted) setStatus({});
      }
    }
    async function current() {
      try {
        const doc = new DOMParser().parseFromString(
          await (await get(stream + "status.xsl", signal)).text(),
          "text/html",
        );
        const mount = Array.from(doc.querySelectorAll("h3.mount"))
          .find((h) => h.textContent.trim() === "Mount Point /stream.mp3")
          .closest(".roundbox");
        const fields = {};
        mount.querySelectorAll("tr").forEach((row) => {
          const cells = row.querySelectorAll("td");
          if (cells.length === 2)
            fields[cells[0].textContent.trim()] = cells[1].textContent.trim();
        });
        setTrack({
          title: fields["Currently playing:"],
          listeners: fields["Listeners (current):"],
        });
      } catch {
        if (!signal.aborted) setTrack(null);
      }
    }
    async function library() {
      try {
        const rows = await (await get(api + "library", signal)).json();
        setSongs(rows.length ? JSON.parse(rows[0][1]) : []);
      } catch {
        if (!signal.aborted) setLibraryError(true);
      }
    }
    library();
    function poll() {
      refresh();
      current();
    }
    poll();
    const timer = setInterval(poll, 5000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, []);
  async function action(song) {
    if (
      !song &&
      !window.confirm(
        t("Skip this song for everyone?", "¿Saltar esta canción para todos?"),
      )
    )
      return;
    notify("pending");
    try {
      await get(
        api +
          (song ? "next?keyword=" + encodeURIComponent(file(song)) : "skip"),
      );
      notify(song ? "sent" : "skip");
      if (song) search("");
    } catch {
      notify("failed");
    }
  }
  const results = songs.filter((s) =>
    file(s).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const elapsed = Number(status.elapsed) || 0;
  const time = (n) =>
    Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
  return (
    <main className="player">
      <div className="eyebrow">
        {t("Studio station", "Emisora del estudio")}
      </div>
      <h1>
        Lidyi Radio<span>.</span>
      </h1>
      <section className="deck">
        <div className="row">
          <strong>
            {playing
              ? t("On air", "En directo")
              : t("Live stream", "Emisión en directo")}
          </strong>
          {track && (
            <span>
              {track.listeners || 0} {t("listeners", "oyentes")}
            </span>
          )}
        </div>
        <h2>{track?.title || t("Lidyi Radio", "Radio Lidyi")}</h2>
        {status.duration > 0 && (
          <div className="row">
            <small>{time(elapsed)}</small>
            <progress
              aria-label={t("Song progress", "Progreso")}
              value={elapsed}
              max={status.duration}
            />
            <small>{time(Number(status.remaining) || 0)}</small>
          </div>
        )}
        <audio
          ref={audio}
          preload="none"
          onPlaying={() => {
            attempts.current = 0;
            play(true);
            setError(false);
          }}
          onPause={() => play(false)}
          onError={() => {
            play(false);
            setError(true);
            if (attempts.current < 5) {
              retry.current = setTimeout(startStream, 3000 * ++attempts.current);
            }
          }}
        />
        <div className="controls">
          <button
            className="cta"
            onClick={() => {
              if (playing) {
                audio.current.pause();
                return;
              }
              attempts.current = 0;
              startStream();
            }}
          >
            {playing
              ? t("Ⅱ  Pause", "Ⅱ  Pausar")
              : t("▶  Play live", "▶  Escuchar")}
          </button>
          <input
            type="range"
            aria-label={t("Volume", "Volumen")}
            defaultValue="100"
            onChange={(e) => (audio.current.volume = e.target.value / 100)}
          />
          <button disabled={message === "pending"} onClick={() => action()}>
            {t("Skip", "Saltar")} ⏭
          </button>
        </div>
        {error && (
          <p role="alert">
            {t(
              "Stream unavailable. Press play to retry.",
              "Emisión no disponible. Pulsa Escuchar para reintentar.",
            )}
          </p>
        )}
        <div role="status">
          {
            {
              sent: t("Song requested", "Canción solicitada"),
              pending: t("Sending…", "Enviando…"),
              failed: t(
                "Request failed. Try again.",
                "Error al enviar. Inténtalo de nuevo.",
              ),
              skip: t("Skip requested", "Salto solicitado"),
            }[message]
          }
        </div>
      </section>
      <div className="columns">
        <section>
          <h2>{t("Up next", "A continuación")}</h2>
          {status.queue?.length ? (
            <ol>
              {status.queue.map((s, i) => (
                <li key={i}>{file(s)}</li>
              ))}
            </ol>
          ) : (
            <p>
              {status.queue
                ? t("No requests yet", "Sin solicitudes")
                : t("Queue unavailable", "Cola no disponible")}
            </p>
          )}
        </section>
        <section>
          <h2>{t("Request a song", "Pide una canción")}</h2>
          <input
            type="search"
            aria-label={t("Search", "Buscar")}
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder={
              t("Search library", "Buscar en la biblioteca") +
              " (" +
              songs.length +
              ")"
            }
          />
          {results.length ? (
            <div className="songs">
              {results.map((s, i) => (
                <button
                  key={i}
                  disabled={message === "pending"}
                  onClick={() => action(s)}
                >
                  ＋ {file(s)}
                </button>
              ))}
            </div>
          ) : (
            <p>
              {libraryError
                ? t("Library unavailable", "Biblioteca no disponible")
                : t("No songs found", "Sin resultados")}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
