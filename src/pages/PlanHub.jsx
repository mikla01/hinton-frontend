import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListChecks,
  Plus,
  Trash2,
} from "lucide-react";

import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { actionsApi, appointmentsApi } from "../api/endpoints";

const TABS = [
  { id: "actions", icon: ListChecks, key: "plan.tabs.actions" },
  { id: "appointments", icon: CalendarClock, key: "plan.tabs.appointments" },
  { id: "calendar", icon: Calendar, key: "plan.tabs.calendar" },
];

const isoDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function PlanHub() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const reqTab = params.get("tab");
  const activeTab = TABS.some((x) => x.id === reqTab) ? reqTab : "actions";

  const setTab = (id) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (id === "actions") n.delete("tab");
      else n.set("tab", id);
      return n;
    }, { replace: true });
  };

  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [calMode, setCalMode] = useState("7d");
  const [anchor, setAnchor] = useState(() => new Date());

  // New Appointment inline form state
  const [apTitle, setApTitle] = useState("");
  const [apProvider, setApProvider] = useState("");
  const [apDate, setApDate] = useState("");
  const [apPrep, setApPrep] = useState("");

  const actionsQ = useQuery({
    queryKey: ["actions", statusFilter],
    queryFn: () => actionsApi.list(statusFilter === "ALL" ? {} : { status: statusFilter }),
  });
  const allActionsQ = useQuery({
    queryKey: ["actions", "ALL_CAL"],
    queryFn: () => actionsApi.list(),
    enabled: activeTab === "calendar",
  });
  const apptsQ = useQuery({
    queryKey: ["appointments"],
    queryFn: () => appointmentsApi.list(),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["actions"] });
    qc.invalidateQueries({ queryKey: ["appointments"] });
  };

  const doneAction = useMutation({ mutationFn: (id) => actionsApi.done(id), onSuccess: refresh });
  const snoozeAction = useMutation({ mutationFn: (id) => actionsApi.snooze(id, 1), onSuccess: refresh });
  const delAction = useMutation({ mutationFn: (id) => actionsApi.remove(id), onSuccess: refresh });
  const createAppt = useMutation({
    mutationFn: () =>
      appointmentsApi.create({
        title: apTitle.trim(),
        provider: apProvider.trim(),
        starts_at: new Date(apDate).toISOString(),
        prep_notes: apPrep.trim(),
        status: "CONFIRMED",
        category: "MEDICAL",
      }),
    onSuccess: () => {
      setApTitle("");
      setApProvider("");
      setApDate("");
      setApPrep("");
      refresh();
    },
  });
  const delAppt = useMutation({ mutationFn: (id) => appointmentsApi.remove(id), onSuccess: refresh });

  const actionRows = actionsQ.data?.results ?? actionsQ.data ?? [];
  const apptRows = apptsQ.data?.results ?? apptsQ.data ?? [];
  const calActions = allActionsQ.data?.results ?? allActionsQ.data ?? [];

  const calDays = useMemo(() => {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
    if (calMode === "3d") {
      return [0, 1, 2].map((i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    }
    if (calMode === "7d") {
      return Array.from({ length: 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    }
    const first = new Date(start.getFullYear(), start.getMonth(), 1);
    const total = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    return Array.from({ length: total }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1));
  }, [anchor, calMode]);

  const eventsByDay = useMemo(() => {
    const map = {};
    for (const a of calActions) {
      if (!a.due_date || a.status === "DISMISSED") continue;
      map[a.due_date] = map[a.due_date] || [];
      map[a.due_date].push({ id: `a-${a.id}`, kind: "ACTION", title: a.title, done: a.status === "DONE" });
    }
    for (const ap of apptRows) {
      if (!ap.starts_at || ap.status === "CANCELLED") continue;
      const d = isoDay(new Date(ap.starts_at));
      map[d] = map[d] || [];
      map[d].push({ id: `ap-${ap.id}`, kind: "APPT", title: ap.title, prep: ap.prep_notes });
    }
    return map;
  }, [calActions, apptRows]);

  const stepAnchor = (dir) => {
    const d = new Date(anchor);
    if (calMode === "3d") d.setDate(d.getDate() + dir * 3);
    else if (calMode === "7d") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setAnchor(d);
  };

  const fieldCls =
    "h-10 w-full rounded-xl border border-hairline bg-paper/60 px-3 text-sm text-ink outline-none focus:border-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark";

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-dark-faint">
            {t("plan.kicker")}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
            {t("plan.title")}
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

      {/* TAB 1: ACTIONS */}
      {activeTab === "actions" && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("plan.tabs.actions")}</h2>
            <div className="inline-flex rounded-xl bg-paper p-1 dark:bg-paper-dark">
              {["OPEN", "DONE", "ALL"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    statusFilter === st
                      ? "bg-surface text-accent shadow-xs dark:bg-surface-dark dark:text-accent-dark"
                      : "text-ink-muted dark:text-ink-dark-muted"
                  }`}
                >
                  {t(`plan.filters.${st}`)}
                </button>
              ))}
            </div>
          </div>

          {actionRows.length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-10 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noOpenActions")}
            </p>
          ) : (
            <ul className="divide-y divide-hairline dark:divide-hairline-dark">
              {actionRows.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${a.status === "DONE" ? "line-through opacity-60" : "text-ink dark:text-ink-dark"}`}>
                      {a.title}
                    </p>
                    <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                      {a.due_date || t("plan.noDate")} · {t(`priority.${a.priority}`)}
                      {a.waiting_on ? ` · ${t("plan.waitingOn")}: ${a.waiting_on}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {a.status !== "DONE" && (
                      <>
                        <Button variant="secondary" className="h-8 px-2.5 text-xs" onClick={() => doneAction.mutate(a.id)}>
                          <CheckCircle2 size={14} className="text-health dark:text-health-dark" /> {t("common.done")}
                        </Button>
                        <Button variant="ghost" className="h-8 px-2 text-xs" onClick={() => snoozeAction.mutate(a.id)}>
                          <Clock size={13} /> +1d
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => delAction.mutate(a.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {/* TAB 2: APPOINTMENTS */}
      {activeTab === "appointments" && (
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("plan.newAppt")}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (apTitle.trim() && apDate) createAppt.mutate();
              }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input
                className={`${fieldCls} sm:col-span-4`}
                placeholder={t("plan.apptTitlePlaceholder")}
                value={apTitle}
                onChange={(e) => setApTitle(e.target.value)}
                required
              />
              <input
                className={`${fieldCls} sm:col-span-3`}
                placeholder={t("plan.providerPlaceholder")}
                value={apProvider}
                onChange={(e) => setApProvider(e.target.value)}
              />
              <input
                type="datetime-local"
                className={`${fieldCls} sm:col-span-3`}
                value={apDate}
                onChange={(e) => setApDate(e.target.value)}
                required
              />
              <Button type="submit" disabled={createAppt.isPending} className="sm:col-span-2">
                <Plus size={15} /> {t("common.add")}
              </Button>
              <input
                className={`${fieldCls} sm:col-span-12`}
                placeholder={t("plan.prepPlaceholder")}
                value={apPrep}
                onChange={(e) => setApPrep(e.target.value)}
              />
            </form>
          </Card>

          <Card>
            <h2 className="mb-3 font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("plan.tabs.appointments")}</h2>
            {apptRows.length === 0 ? (
              <p className="rounded-xl bg-paper/60 px-4 py-10 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
                {t("dashboard.noAppts")}
              </p>
            ) : (
              <div className="space-y-2.5">
                {apptRows.map((ap) => (
                  <div
                    key={ap.id}
                    className="flex flex-col gap-2 rounded-xl border border-hairline p-4 sm:flex-row sm:items-center sm:justify-between dark:border-hairline-dark"
                  >
                    <div>
                      <p className="font-semibold text-ink dark:text-ink-dark">{ap.title}</p>
                      <p className="text-xs text-accent dark:text-accent-dark">
                        {new Date(ap.starts_at).toLocaleString(i18n.language)}
                        {ap.provider ? ` · ${ap.provider}` : ""}
                      </p>
                      {ap.prep_notes && (
                        <p className="mt-1 text-xs text-spark dark:text-spark-dark">📝 {ap.prep_notes}</p>
                      )}
                    </div>
                    <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => delAppt.mutate(ap.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: CALENDAR (3d / 7d / Month) */}
      {activeTab === "calendar" && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="h-8 px-2.5" onClick={() => stepAnchor(-1)}>
                <ChevronLeft size={15} />
              </Button>
              <Button variant="secondary" className="h-8 px-3 text-xs" onClick={() => setAnchor(new Date())}>
                {t("calendar.today")}
              </Button>
              <Button variant="secondary" className="h-8 px-2.5" onClick={() => stepAnchor(1)}>
                <ChevronRight size={15} />
              </Button>
            </div>
            <div className="inline-flex rounded-xl bg-paper p-1 dark:bg-paper-dark">
              {["3d", "7d", "month"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCalMode(m)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    calMode === m
                      ? "bg-surface text-accent shadow-xs dark:bg-surface-dark dark:text-accent-dark"
                      : "text-ink-muted dark:text-ink-dark-muted"
                  }`}
                >
                  {t(`calendar.views.${m}`)}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-2.5 ${
              calMode === "3d"
                ? "grid-cols-1 sm:grid-cols-3"
                : calMode === "7d"
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-7"
                  : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
            }`}
          >
            {calDays.map((day) => {
              const key = isoDay(day);
              const isToday = key === isoDay(new Date());
              const evs = eventsByDay[key] || [];
              return (
                <div
                  key={key}
                  className={`min-h-[110px] rounded-xl border p-2.5 ${
                    isToday
                      ? "border-accent bg-accent-soft/35 dark:border-accent-dark dark:bg-accent-dark/10"
                      : "border-hairline bg-paper/40 dark:border-hairline-dark dark:bg-paper-dark/40"
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                    {day.toLocaleDateString(i18n.language, { weekday: "short", day: "numeric", month: "short" })}
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {evs.map((ev) => (
                      <div
                        key={ev.id}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium ${
                          ev.kind === "APPT"
                            ? "bg-accent text-white dark:bg-accent-dark dark:text-[#0f111a]"
                            : "bg-spark-soft text-spark dark:bg-spark-dark/20 dark:text-spark-dark"
                        }`}
                      >
                        <p className="truncate">{ev.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
