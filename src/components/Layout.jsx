import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  CalendarClock,
  Globe,
  HeartPulse,
  Home,
  Inbox,
  Info,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from "lucide-react";

import { actionsApi, dashboard } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";
import Button from "./ui/Button";
import Logo from "./ui/Logo";

const navItems = [
  { to: "/", key: "nav.home", end: true, icon: Home },
  { to: "/inbox", key: "nav.inbox", badge: "inbox", icon: Inbox },
  { to: "/plan", key: "nav.plan", icon: CalendarClock },
  { to: "/life", key: "nav.life", icon: HeartPulse },
];

const systemItems = [
  { to: "/settings", key: "nav.settings", icon: Settings },
  { to: "/about", key: "nav.about", icon: Info },
];

function useThemeState() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("hinton_theme", next ? "dark" : "light");
    setDark(next);
  };
  return { dark, toggle };
}

function QuickCaptureModal({ onClose }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [notes, setNotes] = useState("");

  const create = useMutation({
    mutationFn: () =>
      actionsApi.create({
        title: title.trim(),
        due_date: dueDate || null,
        priority,
        notes,
        status: "OPEN",
        source_kind: "MANUAL",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["actions"] });
      onClose();
    },
  });

  const fieldCls =
    "h-11 w-full rounded-xl border border-hairline bg-paper/60 px-3.5 text-sm text-ink outline-none focus:border-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
      <div className="bento-card w-full max-w-md p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">
            {t("quickAdd.title")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted"
          >
            <X size={16} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) create.mutate();
          }}
          className="space-y-3.5"
        >
          <input
            className={fieldCls}
            placeholder={t("quickAdd.placeholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              className={fieldCls}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
            <select className={fieldCls} value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="LOW">{t("priority.LOW")}</option>
              <option value="MEDIUM">{t("priority.MEDIUM")}</option>
              <option value="HIGH">{t("priority.HIGH")}</option>
            </select>
          </div>
          <textarea
            rows={2}
            className="w-full rounded-xl border border-hairline bg-paper/60 p-3 text-sm text-ink outline-none focus:border-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark"
            placeholder={t("quickAdd.notesPlaceholder")}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Layout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const { dark, toggle: toggleTheme } = useThemeState();

  const dashQ = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboard.summary,
    staleTime: 30_000,
  });
  const pendingCount =
    (dashQ.data?.counts?.proposed_actions || 0) + (dashQ.data?.counts?.proposed_appointments || 0);

  const isEn = i18n.language?.startsWith("en");
  const toggleLang = () => i18n.changeLanguage(isEn ? "es" : "en");
  const displayName = user?.first_name
    ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ""}`
    : user?.username;
  const initials = (user?.first_name || user?.username || "H").trim().slice(0, 2).toUpperCase();

  const renderSidebarItem = ({ to, key, end, badge, icon: Icon }) => (
    <NavLink key={to} to={to} end={end} onClick={() => setDrawerOpen(false)}>
      {({ isActive }) => (
        <span
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
            isActive
              ? "bg-accent-soft font-semibold text-accent dark:bg-accent-dark/15 dark:text-accent-dark"
              : "font-medium text-ink-muted hover:bg-surface-muted/80 hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark"
          }`}
        >
          <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} />
          <span className="truncate">{t(key)}</span>
          {badge === "inbox" && pendingCount > 0 && (
            <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-spark px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums text-white dark:bg-spark-dark dark:text-[#111831]">
              {pendingCount > 99 ? "99+" : pendingCount}
            </span>
          )}
        </span>
      )}
    </NavLink>
  );

  const navList = (
    <nav className="flex flex-col gap-1">
      {navItems.map(renderSidebarItem)}
      <div className="mt-4 border-t border-hairline pt-4 dark:border-hairline-dark">
        {systemItems.map(renderSidebarItem)}
      </div>
    </nav>
  );

  return (
    <div className="flex h-full bg-paper dark:bg-paper-dark">
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-hairline bg-surface px-4 py-5 dark:border-hairline-dark dark:bg-surface-dark md:flex">
        <div className="mb-7 flex items-center gap-3 px-2">
          <Logo size={36} />
          <div className="min-w-0">
            <p className="font-serif text-xl font-medium leading-none tracking-tight text-ink dark:text-ink-dark">
              {t("app.title")}
            </p>
            <p className="mt-1 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-spark dark:text-spark-dark">
              {t("app.shortTag")}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{navList}</div>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-hairline bg-paper/70 px-2.5 py-2 dark:border-hairline-dark dark:bg-paper-dark/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink dark:text-ink-dark">{displayName}</p>
            {user?.first_name && (
              <p className="truncate text-[11px] text-ink-faint dark:text-ink-dark-faint">@{user.username}</p>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-faint transition hover:text-danger dark:text-ink-dark-faint dark:hover:text-danger-dark"
            title={t("nav.logout")}
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-l border-hairline bg-surface p-5 shadow-2xl dark:border-hairline-dark dark:bg-surface-dark">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Logo size={32} />
                <div>
                  <p className="text-sm font-semibold text-ink dark:text-ink-dark">{displayName}</p>
                  <p className="text-xs text-ink-faint dark:text-ink-dark-faint">@{user?.username}</p>
                </div>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 text-ink-muted">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1">{navList}</div>
            <div className="mt-5 space-y-2 border-t border-hairline pt-4 dark:border-hairline-dark">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted"
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
                {dark ? t("nav.lightMode") : t("nav.darkMode")}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted"
              >
                <span className="flex items-center gap-3">
                  <Globe size={17} /> {t("nav.language")}
                </span>
                <span className="rounded-md bg-paper px-2 py-0.5 text-xs font-semibold dark:bg-paper-dark">
                  {isEn ? "EN" : "ES"}
                </span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger dark:text-danger-dark"
              >
                <LogOut size={17} /> {t("nav.logout")}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-surface/90 px-4 backdrop-blur-md dark:border-hairline-dark dark:bg-surface-dark/90 sm:px-6">
          <div className="flex items-center gap-2.5 md:hidden">
            <Logo size={28} />
            <span className="font-serif text-lg font-medium text-ink dark:text-ink-dark">
              {t("app.title")}
            </span>
          </div>
          <div className="hidden md:block" />

          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="hidden h-9 px-3.5 text-xs sm:inline-flex"
            >
              <Plus size={15} /> {t("quickAdd.button")}
            </Button>
            <button
              type="button"
              onClick={toggleLang}
              className="hidden h-9 items-center rounded-full border border-hairline px-3 text-xs font-semibold text-ink-muted hover:text-ink dark:border-hairline-dark dark:text-ink-dark-muted dark:hover:text-ink-dark md:inline-flex"
            >
              {isEn ? "ES" : "EN"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink-muted hover:text-ink dark:border-hairline-dark dark:text-ink-dark-muted dark:hover:text-ink-dark md:inline-flex"
              aria-label={t("nav.toggleTheme")}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted dark:text-ink-dark-muted md:hidden"
              aria-label={t("nav.menu")}
            >
              <Menu size={20} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 pb-24 pt-5 sm:px-6 md:pb-8 lg:px-8">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-hairline bg-surface/95 px-2 backdrop-blur-md dark:border-hairline-dark dark:bg-surface-dark/95 md:hidden">
          {[navItems[0], navItems[1]].map(({ to, key, end, badge, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} className="flex flex-1 flex-col items-center py-1">
              {({ isActive }) => (
                <span
                  className={`relative flex flex-col items-center gap-0.5 text-[11px] ${
                    isActive
                      ? "font-semibold text-accent dark:text-accent-dark"
                      : "text-ink-muted dark:text-ink-dark-muted"
                  }`}
                >
                  <Icon size={19} />
                  {badge === "inbox" && pendingCount > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-spark px-1 text-[9px] font-bold text-white dark:bg-spark-dark dark:text-[#111831]">
                      {pendingCount > 9 ? "9+" : pendingCount}
                    </span>
                  )}
                  <span>{t(key)}</span>
                </span>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="flex h-11 w-11 -translate-y-2 items-center justify-center rounded-full bg-accent text-white shadow-float dark:bg-accent-dark dark:text-[#0f111a]"
            aria-label={t("quickAdd.button")}
          >
            <Plus size={22} />
          </button>

          {[navItems[2], navItems[3]].map(({ to, key, icon: Icon }) => (
            <NavLink key={to} to={to} className="flex flex-1 flex-col items-center py-1">
              {({ isActive }) => (
                <span
                  className={`flex flex-col items-center gap-0.5 text-[11px] ${
                    isActive
                      ? "font-semibold text-accent dark:text-accent-dark"
                      : "text-ink-muted dark:text-ink-dark-muted"
                  }`}
                >
                  <Icon size={19} />
                  <span>{t(key)}</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {quickOpen && <QuickCaptureModal onClose={() => setQuickOpen(false)} />}
    </div>
  );
}
