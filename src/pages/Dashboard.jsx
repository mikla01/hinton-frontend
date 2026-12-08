import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  Sparkles,
  Trash2,
} from "lucide-react";

import Card from "../components/ui/Card";
import { actionsApi, appointmentsApi, dashboard } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";

function fmtDateTime(iso, lang = "es") {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(lang.startsWith("en") ? "en-US" : "es-CO", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboard.summary,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["actions"] });
    qc.invalidateQueries({ queryKey: ["appointments"] });
  };

  const approveAction = useMutation({ mutationFn: (id) => actionsApi.approve(id), onSuccess: invalidate });
  const doneAction = useMutation({ mutationFn: (id) => actionsApi.done(id), onSuccess: invalidate });
  const snoozeAction = useMutation({ mutationFn: (id) => actionsApi.snooze(id, 1), onSuccess: invalidate });
  const dismissAction = useMutation({ mutationFn: (id) => actionsApi.dismiss(id), onSuccess: invalidate });
  const confirmAppt = useMutation({ mutationFn: (id) => appointmentsApi.confirm(id), onSuccess: invalidate });
  const dismissAppt = useMutation({ mutationFn: (id) => appointmentsApi.dismiss(id), onSuccess: invalidate });

  const counts = data?.counts || {};
  const proposedTotal = (counts.proposed_actions || 0) + (counts.proposed_appointments || 0);
  const name = user?.first_name || user?.username || "";

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      {/* Midnight-Indigo Editorial Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#232d58] bg-[#111831] p-6 text-[#f1f2f8] shadow-card sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#f5a623]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#818cf8]/20 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#f5a623]/30 bg-[#f5a623]/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#ffd166]">
              <Sparkles size={12} /> {t("dashboard.kicker")}
            </p>
            <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              {t("dashboard.greeting", { name })}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[#c6cbe0]/85">
              {proposedTotal > 0
                ? t("dashboard.pendingHint", { count: proposedTotal })
                : t("dashboard.allClearHint")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: t("dashboard.kpi.proposals"), value: proposedTotal, to: "/inbox", tone: "text-[#ffd166]" },
              { label: t("dashboard.kpi.openActions"), value: counts.open_actions ?? 0, to: "/plan", tone: "text-white" },
              { label: t("dashboard.kpi.appointments"), value: counts.upcoming_appointments ?? 0, to: "/plan?tab=appointments", tone: "text-[#a5b4fc]" },
              { label: t("dashboard.kpi.documents"), value: counts.documents ?? 0, to: "/inbox?tab=documents", tone: "text-[#6ee7b7]" },
            ].map((k) => (
              <Link
                key={k.label}
                to={k.to}
                className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 transition hover:bg-white/[0.1]"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#a5b4fc]/75">
                  {k.label}
                </p>
                <p className={`mt-1 font-serif text-2xl font-medium tabular-nums ${k.tone}`}>
                  {isLoading ? "—" : k.value}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI Proposals Awaiting Approval */}
      {proposedTotal > 0 && (
        <Card className="border-spark/35 bg-spark-soft/25 dark:border-spark-dark/30 dark:bg-spark-dark/[0.06]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={17} className="text-spark dark:text-spark-dark" />
              <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">
                {t("dashboard.proposalsTitle")}
              </h2>
            </div>
            <Link
              to="/inbox"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline dark:text-accent-dark"
            >
              {t("common.viewAll")} <ArrowRight size={13} />
            </Link>
          </div>

          <div className="space-y-2.5">
            {(data?.proposed_actions || []).map((a) => (
              <div
                key={`pa-${a.id}`}
                className="flex flex-col gap-2 rounded-xl border border-hairline bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-hairline-dark dark:bg-surface-dark"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink dark:text-ink-dark">{a.title}</p>
                  <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                    {a.source_email_received_at ? `${fmtDateTime(a.source_email_received_at, i18n.language)} · ` : ""}
                    {a.source_email_sender ? `${a.source_email_sender} · ` : ""}
                    {a.source_email_subject || a.source_document_title || a.notes || t("inbox.proposedAction")}
                  </p>
                  {a.source_email_gmail_url && (
                    <a
                      href={a.source_email_gmail_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline dark:text-accent-dark"
                    >
                      {t("inbox.openInGmail")} <ExternalLink size={11} />
                    </a>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => approveAction.mutate(a.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-2.5 text-xs font-semibold text-white hover:brightness-110 dark:bg-accent-dark dark:text-[#0f111a]"
                  >
                    <Check size={14} /> {t("common.approve")}
                  </button>
                  <button
                    type="button"
                    onClick={() => snoozeAction.mutate(a.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline px-2.5 text-xs font-semibold text-ink-muted hover:text-ink dark:border-hairline-dark dark:text-ink-dark-muted"
                  >
                    <Clock size={13} /> +1d
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissAction.mutate(a.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-danger/80 hover:bg-danger/10 dark:text-danger-dark/80"
                    title={t("common.dismiss")}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            {(data?.proposed_appointments || []).map((ap) => (
              <div
                key={`pap-${ap.id}`}
                className="flex flex-col gap-2 rounded-xl border border-hairline bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-hairline-dark dark:bg-surface-dark"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink dark:text-ink-dark">📅 {ap.title}</p>
                  <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                    {fmtDateTime(ap.starts_at, i18n.language)}
                    {ap.provider ? ` · ${ap.provider}` : ""}
                    {ap.prep_notes ? ` · ${ap.prep_notes}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => confirmAppt.mutate(ap.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-accent px-2.5 text-xs font-semibold text-white dark:bg-accent-dark dark:text-[#0f111a]"
                  >
                    <Check size={14} /> {t("common.confirm")}
                  </button>
                  <button
                    type="button"
                    onClick={() => dismissAppt.mutate(ap.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-danger/80 hover:bg-danger/10 dark:text-danger-dark/80"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Main 2-column Bento grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Open Actions */}
        <Card className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">
              {t("dashboard.openActionsTitle")}
            </h2>
            <Link
              to="/plan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline dark:text-accent-dark"
            >
              {t("common.viewAll")} <ArrowRight size={13} />
            </Link>
          </div>
          {(data?.open_actions || []).length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-8 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noOpenActions")}
            </p>
          ) : (
            <ul className="divide-y divide-hairline-faint dark:divide-hairline-dark-faint">
              {(data?.open_actions || []).slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">{a.title}</p>
                    <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                      {a.due_date || t("plan.noDate")}
                      {a.waiting_on ? ` · ${t("plan.waitingOn")}: ${a.waiting_on}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => doneAction.mutate(a.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-semibold text-health hover:bg-health/10 dark:border-hairline-dark dark:text-health-dark"
                  >
                    <CheckCircle2 size={14} /> {t("common.done")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Upcoming Appointments */}
        <Card className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">
              {t("dashboard.upcomingApptsTitle")}
            </h2>
            <Link
              to="/plan?tab=appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline dark:text-accent-dark"
            >
              {t("common.viewAll")} <ArrowRight size={13} />
            </Link>
          </div>
          {(data?.upcoming_appointments || []).length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-8 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noAppts")}
            </p>
          ) : (
            <div className="space-y-2.5">
              {(data?.upcoming_appointments || []).slice(0, 5).map((ap) => (
                <div
                  key={ap.id}
                  className="rounded-xl border border-hairline/80 bg-paper/45 p-3 dark:border-hairline-dark/80 dark:bg-paper-dark/45"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-ink dark:text-ink-dark">{ap.title}</p>
                    <CalendarClock size={15} className="shrink-0 text-accent dark:text-accent-dark" />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-accent dark:text-accent-dark">
                    {fmtDateTime(ap.starts_at, i18n.language)}
                  </p>
                  {ap.prep_notes && (
                    <p className="mt-1.5 rounded-lg bg-spark-soft/60 px-2.5 py-1 text-xs text-spark dark:bg-spark-dark/15 dark:text-spark-dark">
                      {ap.prep_notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Key Emails */}
        <Card className="lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-ink dark:text-ink-dark">
              <Mail size={17} className="text-accent dark:text-accent-dark" />
              {t("dashboard.recentEmailsTitle")}
            </h2>
            <Link
              to="/inbox?tab=emails"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline dark:text-accent-dark"
            >
              {t("common.viewAll")} <ArrowRight size={13} />
            </Link>
          </div>
          {(data?.recent_emails || []).length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-8 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noEmails")}
            </p>
          ) : (
            <ul className="divide-y divide-hairline-faint dark:divide-hairline-dark-faint">
              {(data?.recent_emails || []).map((em) => (
                <li key={em.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">{em.subject || em.sender}</p>
                    {em.needs_reply && (
                      <span className="shrink-0 rounded-full bg-spark-soft px-2 py-0.5 text-[10px] font-bold text-spark dark:bg-spark-dark/15 dark:text-spark-dark">
                        {t("inbox.needsReply")}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted dark:text-ink-dark-muted">
                    {em.ai_summary || em.snippet}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recent Analyzed PDFs */}
        <Card className="lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-ink dark:text-ink-dark">
              <FileText size={17} className="text-accent dark:text-accent-dark" />
              {t("dashboard.recentDocsTitle")}
            </h2>
            <Link
              to="/inbox?tab=documents"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline dark:text-accent-dark"
            >
              {t("common.viewAll")} <ArrowRight size={13} />
            </Link>
          </div>
          {(data?.recent_documents || []).length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-8 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noDocs")}
            </p>
          ) : (
            <div className="space-y-2.5">
              {(data?.recent_documents || []).map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-hairline/80 bg-paper/45 p-3 dark:border-hairline-dark/80 dark:bg-paper-dark/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink dark:text-ink-dark">{doc.title}</p>
                    <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
                      {doc.biomarkers?.length || 0} {t("inbox.markers")}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-muted dark:text-ink-dark-muted">{doc.summary}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
