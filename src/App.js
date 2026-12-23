import { useState, useEffect } from "react";
import Landscape from "./Landscape";
import Radio from "./Radio";
import "./App.css";

const radio = /\/radio(?:\.html)?\/?$/.test(window.location.pathname);
export default function App() {
  const [lang, setLang] = useState(
    () =>
      localStorage.getItem("language") ||
      (navigator.language.startsWith("es") ? "es" : "en"),
  );
  const [night, setNight] = useState(
    () => localStorage.getItem("theme") !== "light",
  );
  const t = (en, es) => (lang === "es" ? es : en);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = radio ? "Lidyi Radio • Lidyi Studios" : "Lidyi Studios";
    localStorage.setItem("language", lang);
    localStorage.setItem("theme", night ? "dark" : "light");
  }, [lang, night]);
  return (
    <div
      className={
        "site " + (night ? "dark " : "light ") + (radio ? "radio" : "home")
      }
    >
      <div className="art">
        <Landscape night={night} />
      </div>
      <header>
        <a className="brand" href="./">
          <img src="./lidyi.svg" alt="" />
          Lidyi Studios
        </a>
        <nav>
          <a href="./" aria-current={!radio ? "page" : undefined}>
            {t("Studio", "Estudio")}
          </a>
          <a href="./radio.html" aria-current={radio ? "page" : undefined}>
            Radio
          </a>
        </nav>
        <div className="settings">
          <button
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            aria-label={t("Switch to Spanish", "Cambiar a inglés")}
          >
            <span className={lang === "en" ? "active" : ""}>EN</span> /{" "}
            <span className={lang === "es" ? "active" : ""}>ES</span>
          </button>
          <button
            aria-label={
              night
                ? t("Light theme", "Tema claro")
                : t("Dark theme", "Tema oscuro")
            }
            onClick={() => setNight(!night)}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              {night ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
                </>
              ) : (
                <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z" />
              )}
            </svg>
          </button>
        </div>
      </header>
      {radio ? (
        <Radio t={t} />
      ) : (
        <main className="hero">
          <div className="eyebrow">
            {t("Game studio • Peru", "Estudio de videojuegos • Perú")}
          </div>
          <h1>
            Lidyi Studios<span>.</span>
          </h1>
          <p>
            {t(
              "We make games in Peru. Our latest adventure takes a daring crow across a farm guarded by scarecrows.",
              "Creamos videojuegos en Perú. En nuestra última aventura, un cuervo audaz recorre una granja vigilada por espantapájaros.",
            )}
          </p>
          <a className="cta" href="./radio.html">
            <i aria-hidden="true">▂▅▇▃▆</i>
            {t("Listen to Lidyi Radio", "Escuchar Lidyi Radio")}
            <b>→</b>
          </a>
        </main>
      )}
      <footer>
        <span>© {new Date().getFullYear()} Lidyi Studios</span>
        <a href="mailto:deyby57@gmail.com">{t("Contact", "Contacto")}</a>
        <a href="./terms.html" hrefLang="en">
          {t("Terms of use", "Términos de uso (EN)")}
        </a>
      </footer>
    </div>
  );
}
