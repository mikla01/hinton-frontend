import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";

import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState(location.state?.username || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const inviteOk = location.state?.inviteOk;

  const isEn = i18n.language?.startsWith("en");
  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("hinton_theme", next ? "dark" : "light");
    setDark(next);
  };
  const toggleLang = () => i18n.changeLanguage(isEn ? "es" : "en");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username, password);
      navigate("/", { replace: true });
    } catch {
      setError(t("login.invalid"));
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-hairline bg-paper/60 px-3.5 text-sm text-ink placeholder:text-ink-faint/80 outline-none transition focus:border-accent focus:bg-surface focus:ring-4 focus:ring-accent/10 dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark dark:focus:bg-surface-dark dark:focus:ring-accent-dark/15";

  return (
    <div className="relative min-h-full bg-paper dark:bg-paper-dark lg:grid lg:grid-cols-12">
      <div className="absolute right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface/90 px-3 text-xs font-semibold text-ink-muted backdrop-blur transition hover:text-ink dark:border-hairline-dark dark:bg-surface-dark/90 dark:text-ink-dark-muted dark:hover:text-ink-dark"
        >
          {isEn ? "ES" : "EN"}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface/90 text-ink-muted backdrop-blur transition hover:text-ink dark:border-hairline-dark dark:bg-surface-dark/90 dark:text-ink-dark-muted dark:hover:text-ink-dark"
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Left Midnight-Indigo Editorial Hero */}
      <section className="hidden p-5 lg:col-span-6 lg:flex xl:col-span-7 xl:p-7">
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#232d58] bg-[#111831] p-8 text-[#f1f2f8] shadow-float xl:p-11">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#f5a623]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#818cf8]/20 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3.5">
            <Logo size={44} />
            <div>
              <p className="font-serif text-2xl font-medium leading-none tracking-tight text-white">
                {t("app.title")}
              </p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#a5b4fc]/85">
                {t("app.acronym")}
              </p>
            </div>
          </div>

          <div className="relative z-10 my-6 flex flex-col items-center">
            <div className="w-full max-w-[490px] overflow-hidden rounded-2xl">
              <img
                src="/hinton-login-hero.png"
                alt="HINTON"
                className="w-full object-contain"
              />
            </div>
            <div className="mt-4 max-w-lg text-center">
              <h2 className="font-serif text-3xl font-medium leading-tight tracking-tight text-white xl:text-[2.15rem]">
                {t("login.heroHeadline")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c6cbe0]/85">
                {t("login.heroBody")}
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#e2e5f5]/90">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5">
              <Sparkles size={13} className="text-[#f5a623]" />
              {t("login.pillInbox")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5">
              <CalendarClock size={13} className="text-[#f5a623]" />
              {t("login.pillAgenda")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5">
              <ShieldCheck size={13} className="text-[#818cf8]" />
              {t("login.pillPrivate")}
            </span>
          </div>
        </div>
      </section>

      {/* Right Authentication Panel */}
      <main className="flex min-h-full flex-col items-center justify-center px-5 pb-10 pt-20 sm:px-8 lg:col-span-6 lg:py-12 xl:col-span-5">
        <div className="w-full max-w-[410px]">
          <div className="mb-7 flex flex-col items-center text-center lg:hidden">
            <Logo size={50} className="shadow-sm" />
            <h1 className="mt-3.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark">
              {t("app.title")}
            </h1>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-spark dark:text-spark-dark">
              {t("app.shortTag")}
            </p>
          </div>

          <div className="bento-card rounded-3xl p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-serif text-2xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-[1.75rem]">
                {t("login.welcome")}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted dark:text-ink-dark-muted">
                {t("login.subtitle")}
              </p>
            </div>

            {inviteOk && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-accent/25 bg-accent-soft/70 px-3.5 py-3 text-sm text-accent dark:border-accent-dark/30 dark:bg-accent-dark/15 dark:text-accent-dark">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                <span>{t("acceptInvite.success")}</span>
              </div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted dark:text-ink-dark-muted">
                  {t("login.username")}
                </label>
                <input
                  className={inputClass}
                  placeholder={t("login.usernamePlaceholder")}
                  autoComplete="username"
                  autoCapitalize="none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted dark:text-ink-dark-muted">
                  {t("login.password")}
                </label>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-11`}
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-faint hover:text-ink dark:text-ink-dark-faint dark:hover:text-ink-dark"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/10 px-3.5 py-3 text-sm text-danger dark:border-danger-dark/30 dark:bg-danger-dark/15 dark:text-danger-dark">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" disabled={busy} className="mt-2 h-12 w-full text-[15px]">
                {busy && <Loader2 size={17} className="animate-spin" />}
                {busy ? t("login.submitting") : t("login.submit")}
              </Button>
            </form>
          </div>

          <div className="mt-6 flex flex-col items-center gap-1.5 text-center text-xs text-ink-faint dark:text-ink-dark-faint">
            <p>
              {t("app.title")} · {t("app.acronym")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <Link
                to="/info"
                className="font-medium text-ink-muted transition hover:text-accent hover:underline dark:text-ink-dark-muted dark:hover:text-accent-dark"
              >
                {t("about.loginLink")}
              </Link>
              <span aria-hidden="true">·</span>
              <Link
                to="/info?tab=legal"
                className="font-medium text-ink-muted transition hover:text-accent hover:underline dark:text-ink-dark-muted dark:hover:text-accent-dark"
              >
                {t("about.privacyLink")}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
