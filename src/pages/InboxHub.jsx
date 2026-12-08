import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  Check,
  Clock,
  FileText,
  Mail,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";

import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { actionsApi, appointmentsApi, documentsApi, emailsApi } from "../api/endpoints";
import { formatApiError } from "../api/client";

const TABS = [
  { id: "proposals", icon: Sparkles, key: "inbox.tabs.proposals" },
  { id: "emails", icon: Mail, key: "inbox.tabs.emails" },
  { id: "documents", icon: FileText, key: "inbox.tabs.documents" },
];

const FLAG_CLS = {
  HIGH: "bg-danger/15 text-danger dark:bg-danger-dark/20 dark:text-danger-dark",
  LOW: "bg-spark-soft text-spark dark:bg-spark-dark/20 dark:text-spark-dark",
  NORMAL: "bg-health/15 text-health dark:bg-health-dark/20 dark:text-health-dark",
  UNKNOWN: "bg-paper text-ink-muted dark:bg-paper-dark dark:text-ink-dark-muted",
};

export default function InboxHub() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const reqTab = params.get("tab");
  const activeTab = TABS.some((x) => x.id === reqTab) ? reqTab : "proposals";

  const setTab = (id) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (id === "proposals") n.delete("tab");
      else n.set("tab", id);
      return n;
    }, { replace: true });
  };

  const [pdfFile, setPdfFile] = useState(null);
  const [pdfPassword, setPdfPassword] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [uploadError, setUploadError] = useState("");

  const propActionsQ = useQuery({
    queryKey: ["actions", "PROPOSED"],
    queryFn: () => actionsApi.list({ status: "PROPOSED" }),
  });
  const propApptsQ = useQuery({
    queryKey: ["appointments", "PROPOSED"],
    queryFn: () => appointmentsApi.list({ status: "PROPOSED" }),
  });
  const emailsQ = useQuery({
    queryKey: ["emails"],
    queryFn: () => emailsApi.list(),
  });
  const docsQ = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.list(),
  });

  const refreshAll = () => {
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["actions"] });
    qc.invalidateQueries({ queryKey: ["appointments"] });
    qc.invalidateQueries({ queryKey: ["emails"] });
    qc.invalidateQueries({ queryKey: ["documents"] });
  };

  const approveAction = useMutation({ mutationFn: (id) => actionsApi.approve(id), onSuccess: refreshAll });
  const snoozeAction = useMutation({ mutationFn: (id) => actionsApi.snooze(id, 1), onSuccess: refreshAll });
  const dismissAction = useMutation({ mutationFn: (id) => actionsApi.dismiss(id), onSuccess: refreshAll });
  const confirmAppt = useMutation({ mutationFn: (id) => appointmentsApi.confirm(id), onSuccess: refreshAll });
  const dismissAppt = useMutation({ mutationFn: (id) => appointmentsApi.dismiss(id), onSuccess: refreshAll });
  const markEmail = useMutation({
    mutationFn: ({ id, status }) => emailsApi.update(id, { status }),
    onSuccess: refreshAll,
  });

  const uploadDoc = useMutation({
    mutationFn: () => documentsApi.upload(pdfFile, { password: pdfPassword, source_label: sourceLabel }),
    onSuccess: () => {
      setPdfFile(null);
      setPdfPassword("");
      setSourceLabel("");
      setUploadError("");
      refreshAll();
    },
    onError: (e) => setUploadError(formatApiError(e)),
  });

  const propActions = propActionsQ.data?.results ?? propActionsQ.data ?? [];
  const propAppts = propApptsQ.data?.results ?? propApptsQ.data ?? [];
  const emailList = emailsQ.data?.results ?? emailsQ.data ?? [];
  const docList = docsQ.data?.results ?? docsQ.data ?? [];

  const fieldCls =
    "h-10 w-full rounded-xl border border-hairline bg-paper/60 px-3 text-sm text-ink outline-none focus:border-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark";

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-dark-faint">
            {t("inbox.kicker")}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
            {t("inbox.title")}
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

      {/* TAB 1: PROPOSALS */}
      {activeTab === "proposals" && (
        <Card>
          <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">
            {t("inbox.proposalsHeading")}
          </h2>
          <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("inbox.proposalsHint")}</p>

          {propActions.length === 0 && propAppts.length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-10 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("inbox.noProposals")}
            </p>
          ) : (
            <div className="space-y-3">
              {propActions.map((a) => (
                <div
                  key={`a-${a.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-hairline p-4 sm:flex-row sm:items-center sm:justify-between dark:border-hairline-dark"
                >
                  <div className="min-w-0">
                    <span className="rounded-full bg-spark-soft px-2 py-0.5 text-[10px] font-bold uppercase text-spark dark:bg-spark-dark/15 dark:text-spark-dark">
                      {t("inbox.proposedAction")}
                    </span>
                    <p className="mt-1 font-medium text-ink dark:text-ink-dark">{a.title}</p>
                    {a.notes && <p className="text-xs text-ink-muted dark:text-ink-dark-muted">{a.notes}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button className="h-8 px-3 text-xs" onClick={() => approveAction.mutate(a.id)}>
                      <Check size={14} /> {t("common.approve")}
                    </Button>
                    <Button variant="secondary" className="h-8 px-2.5 text-xs" onClick={() => snoozeAction.mutate(a.id)}>
                      <Clock size={13} /> +1d
                    </Button>
                    <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => dismissAction.mutate(a.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))}

              {propAppts.map((ap) => (
                <div
                  key={`ap-${ap.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-hairline p-4 sm:flex-row sm:items-center sm:justify-between dark:border-hairline-dark"
                >
                  <div className="min-w-0">
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
                      {t("inbox.proposedAppt")}
                    </span>
                    <p className="mt-1 font-medium text-ink dark:text-ink-dark">{ap.title}</p>
                    <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                      {new Date(ap.starts_at).toLocaleString()} {ap.provider ? `· ${ap.provider}` : ""}
                      {ap.prep_notes ? ` · ${ap.prep_notes}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button className="h-8 px-3 text-xs" onClick={() => confirmAppt.mutate(ap.id)}>
                      <Check size={14} /> {t("common.confirm")}
                    </Button>
                    <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => dismissAppt.mutate(ap.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 2: KEY EMAILS */}
      {activeTab === "emails" && (
        <Card>
          <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">
            {t("inbox.emailsHeading")}
          </h2>
          <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("inbox.emailsHint")}</p>
          {emailList.length === 0 ? (
            <p className="rounded-xl bg-paper/60 px-4 py-10 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
              {t("dashboard.noEmails")}
            </p>
          ) : (
            <div className="divide-y divide-hairline dark:divide-hairline-dark">
              {emailList.map((em) => (
                <div key={em.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
                        {em.classification}
                      </span>
                      {em.needs_reply && (
                        <span className="rounded-full bg-spark-soft px-2 py-0.5 text-[10px] font-semibold text-spark dark:bg-spark-dark/15 dark:text-spark-dark">
                          {t("inbox.needsReply")}
                        </span>
                      )}
                      {em.trusted_source_name && (
                        <span className="text-xs font-medium text-health dark:text-health-dark">
                          ✓ {em.trusted_source_name}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-ink dark:text-ink-dark">{em.subject || "(Sin asunto)"}</p>
                    <p className="text-xs text-ink-faint dark:text-ink-dark-faint">{em.sender}</p>
                    <p className="mt-1 text-sm text-ink-muted dark:text-ink-dark-muted">{em.ai_summary || em.snippet}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    {em.status !== "REVIEWED" && (
                      <Button
                        variant="secondary"
                        className="h-8 px-2.5 text-xs"
                        onClick={() => markEmail.mutate({ id: em.id, status: "REVIEWED" })}
                      >
                        <Check size={13} /> {t("inbox.markReviewed")}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: TRUSTED PDFs & LAB PRE-ANALYSIS */}
      {activeTab === "documents" && (
        <div className="space-y-5">
          <Card>
            <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">
              {t("inbox.uploadTitle")}
            </h2>
            <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("inbox.uploadHint")}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pdfFile) uploadDoc.mutate();
              }}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <div className="sm:col-span-5">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="block w-full rounded-xl border border-hairline bg-paper/60 p-2 text-xs text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:file:bg-accent-dark/15 dark:file:text-accent-dark"
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  className={fieldCls}
                  placeholder={t("inbox.sourcePlaceholder")}
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="password"
                  className={fieldCls}
                  placeholder={t("inbox.pdfPasswordPlaceholder")}
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={!pdfFile || uploadDoc.isPending} className="w-full">
                  <Upload size={15} /> {uploadDoc.isPending ? t("common.loading") : t("inbox.analyze")}
                </Button>
              </div>
            </form>
            {uploadError && <p className="mt-2.5 text-sm text-danger dark:text-danger-dark">{uploadError}</p>}
          </Card>

          <div className="space-y-4">
            {docList.map((doc) => (
              <Card key={doc.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
                        {doc.doc_kind}
                      </span>
                      {doc.pii_redacted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-health/15 px-2 py-0.5 text-[11px] font-semibold text-health dark:bg-health-dark/15 dark:text-health-dark">
                          <ShieldCheck size={12} /> PII Scrubbed
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-serif text-xl font-medium text-ink dark:text-ink-dark">{doc.title}</h3>
                    {doc.source_label && (
                      <p className="text-xs text-ink-faint dark:text-ink-dark-faint">{doc.source_label}</p>
                    )}
                  </div>
                </div>

                {doc.summary && (
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">{doc.summary}</p>
                )}

                {doc.biomarkers?.length > 0 && (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-hairline text-[10px] uppercase tracking-wider text-ink-faint dark:border-hairline-dark dark:text-ink-dark-faint">
                          <th className="py-2 pr-3">{t("inbox.marker")}</th>
                          <th className="py-2 pr-3">{t("inbox.value")}</th>
                          <th className="py-2 pr-3">{t("inbox.reference")}</th>
                          <th className="py-2">{t("inbox.status")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline-faint dark:divide-hairline-dark-faint">
                        {doc.biomarkers.map((bm) => (
                          <tr key={bm.id}>
                            <td className="py-2 pr-3 font-medium text-ink dark:text-ink-dark">{bm.name}</td>
                            <td className="py-2 pr-3 tabular-nums">
                              {bm.value_raw} {bm.unit}
                            </td>
                            <td className="py-2 pr-3 text-ink-muted dark:text-ink-dark-muted">{bm.reference_range || "—"}</td>
                            <td className="py-2">
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${FLAG_CLS[bm.flag] || FLAG_CLS.UNKNOWN}`}>
                                {bm.flag}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {doc.doctor_questions?.length > 0 && (
                  <div className="mt-4 rounded-xl border border-accent/20 bg-accent-soft/40 p-3.5 dark:border-accent-dark/25 dark:bg-accent-dark/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                      {t("inbox.doctorQuestions")}
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-ink dark:text-ink-dark">
                      {doc.doctor_questions.map((q, idx) => (
                        <li key={idx}>• {q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {doc.doc_kind === "MEDICAL_LAB" && (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-faint dark:text-ink-dark-faint">
                    <AlertTriangle size={12} className="shrink-0 text-spark dark:text-spark-dark" />
                    {t("inbox.medicalDisclaimer")}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
