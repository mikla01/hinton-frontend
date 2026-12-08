import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Check,
  Copy,
  History,
  Mail,
  Moon,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";

import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Logo from "../components/ui/Logo";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";

const CREATOR_NAME = "Miguel Clavijo";
const CREATOR_EMAIL = "global.niclami@gmail.com";

const TABS = [
  { id: "overview", icon: Sparkles, key: "about.tabs.overview" },
  { id: "security", icon: ShieldCheck, key: "about.tabs.security" },
  { id: "legal", icon: Scale, key: "about.tabs.legal" },
  { id: "release", icon: History, key: "about.tabs.release" },
];

export default function About({ publicMode = false }) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [params, setParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  const reqTab = params.get("tab");
  const activeTab = TABS.some((x) => x.id === reqTab) ? reqTab : "overview";
  const isEn = i18n.language?.startsWith("en");

  const setTab = (id) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (id === "overview") n.delete("tab");
      else n.set("tab", id);
      return n;
    }, { replace: true });
  };

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("hinton_theme", next ? "dark" : "light");
    setDark(next);
  };

  const content = (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-dark-faint">
            {t("about.kicker")}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
            {t("about.title")}
          </h1>
        </div>

        <div className="overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <nav className="inline-flex min-w-full items-center gap-1 rounded-2xl border border-hairline bg-surface p-1.5 shadow-card dark:border-hairline-dark dark:bg-surface-dark dark:shadow-card-dark sm:min-w-0">
            {TABS.map(({ id, icon: Icon, key }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-[13px] ${
                  activeTab === id
                    ? "bg-accent-soft text-accent shadow-xs dark:bg-accent-dark/15 dark:text-accent-dark"
                    : "text-ink-muted hover:bg-paper/80 hover:text-ink dark:text-ink-dark-muted dark:hover:bg-paper-dark/60 dark:hover:text-ink-dark"
                }`}
              >
                <Icon size={15} /> {t(key)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {activeTab === "overview" && (
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-3xl border border-[#232d58] bg-[#111831] p-7 text-[#f1f2f8] shadow-card">
            <div className="flex flex-wrap items-center gap-3.5">
              <Logo size={54} />
              <div>
                <span className="rounded-full border border-[#f5a623]/35 bg-[#f5a623]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#ffd166]">
                  v1.0 · {t("about.edition")}
                </span>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#a5b4fc]/85">
                  {t("app.acronym")}
                </p>
              </div>
            </div>
            <h2 className="mt-4 font-serif text-3xl font-medium text-white">{t("about.heroHeadline")}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#c6cbe0]/85">{t("about.heroBody")}</p>
          </section>

          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-ink-faint dark:text-ink-dark-faint">
                  {t("about.creator.kicker")}
                </p>
                <h3 className="mt-0.5 font-serif text-xl font-medium text-ink dark:text-ink-dark">{CREATOR_NAME}</h3>
                <p className="mt-1 max-w-xl text-sm text-ink-muted dark:text-ink-dark-muted">{t("about.creator.bio")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${CREATOR_EMAIL}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white dark:bg-accent-dark dark:text-[#0f111a]"
                >
                  <Mail size={15} /> {CREATOR_EMAIL}
                </a>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={async () => {
                    await navigator.clipboard.writeText(CREATOR_EMAIL);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? t("about.creator.copied") : t("about.creator.copy")}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "security" && (
        <Card className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-ink dark:text-ink-dark">{t("about.security.title")}</h2>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.security.p1")}</p>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.security.p2")}</p>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.security.p3")}</p>
        </Card>
      )}

      {activeTab === "legal" && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="font-serif text-2xl font-medium text-ink dark:text-ink-dark">{t("about.legal.title")}</h2>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.legal.art15")}</p>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.legal.ley1581")}</p>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.legal.ley1273")}</p>
          </Card>

          <Card className="border-spark/35 bg-spark-soft/25 dark:border-spark-dark/30 dark:bg-spark-dark/[0.06]">
            <div className="flex items-start gap-3">
              <ShieldAlert size={20} className="mt-0.5 shrink-0 text-spark dark:text-spark-dark" />
              <div>
                <h3 className="font-serif text-lg font-medium text-ink dark:text-ink-dark">{t("about.legal.medicalTitle")}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                  {t("about.legal.medicalBody")}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "release" && (
        <Card className="space-y-3">
          <h2 className="font-serif text-2xl font-medium text-ink dark:text-ink-dark">v1.0.0 — Fase 1</h2>
          <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{t("about.release.body")}</p>
        </Card>
      )}

      <footer className="pb-4 pt-2 text-center text-xs text-ink-faint dark:text-ink-dark-faint">
        © {new Date().getFullYear()} HINTON · {CREATOR_NAME} · {CREATOR_EMAIL}
      </footer>
    </div>
  );

  if (publicMode) {
    return (
      <div className="min-h-full bg-paper dark:bg-paper-dark">
        <div className="sticky top-0 z-30 border-b border-hairline bg-surface/90 backdrop-blur-md dark:border-hairline-dark dark:bg-surface-dark/90">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to={isAuthenticated ? "/" : "/login"} className="flex items-center gap-2.5">
              <Logo size={32} />
              <span className="font-serif text-lg font-medium text-ink dark:text-ink-dark">HINTON</span>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => i18n.changeLanguage(isEn ? "es" : "en")}
                className="inline-flex h-9 items-center rounded-full border border-hairline px-3 text-xs font-semibold text-ink-muted dark:border-hairline-dark dark:text-ink-dark-muted"
              >
                {isEn ? "ES" : "EN"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink-muted dark:border-hairline-dark dark:text-ink-dark-muted"
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <Link
                to={isAuthenticated ? "/" : "/login"}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent px-3.5 text-xs font-semibold text-white dark:bg-accent-dark dark:text-[#0f111a]"
              >
                <ArrowLeft size={14} />
                {isAuthenticated ? t("about.publicBar.backToApp") : t("about.publicBar.backToLogin")}
              </Link>
            </div>
          </div>
        </div>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{content}</main>
      </div>
    );
  }

  return content;
}
