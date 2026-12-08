import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Activity, BookMarked, HeartPulse, Smartphone, Sparkles } from "lucide-react";

import Card from "../components/ui/Card";
import { biomarkersApi } from "../api/endpoints";

const FLAG_CLS = {
  HIGH: "bg-danger/15 text-danger dark:bg-danger-dark/20 dark:text-danger-dark",
  LOW: "bg-spark-soft text-spark dark:bg-spark-dark/20 dark:text-spark-dark",
  NORMAL: "bg-health/15 text-health dark:bg-health-dark/20 dark:text-health-dark",
  UNKNOWN: "bg-paper text-ink-muted dark:bg-paper-dark dark:text-ink-dark-muted",
};

export default function LifeHub() {
  const { t } = useTranslation();
  const bmQ = useQuery({ queryKey: ["biomarkers"], queryFn: () => biomarkersApi.list() });
  const rows = bmQ.data?.results ?? bmQ.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-dark-faint">
          {t("life.kicker")}
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
          {t("life.title")}
        </h1>
      </header>

      <Card>
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
            <HeartPulse size={18} />
          </span>
          <div>
            <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("life.biomarkersTitle")}</h2>
            <p className="text-sm text-ink-muted dark:text-ink-dark-muted">{t("life.biomarkersHint")}</p>
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-xl bg-paper/60 px-4 py-10 text-center text-sm text-ink-faint dark:bg-paper-dark/50 dark:text-ink-dark-faint">
            {t("life.noBiomarkers")}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-hairline text-[11px] uppercase tracking-wider text-ink-faint dark:border-hairline-dark dark:text-ink-dark-faint">
                  <th className="py-2.5 pr-4">{t("inbox.marker")}</th>
                  <th className="py-2.5 pr-4">{t("inbox.value")}</th>
                  <th className="py-2.5 pr-4">{t("inbox.reference")}</th>
                  <th className="py-2.5 pr-4">{t("life.date")}</th>
                  <th className="py-2.5">{t("inbox.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-faint dark:divide-hairline-dark-faint">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-medium text-ink dark:text-ink-dark">{r.name}</td>
                    <td className="py-3 pr-4 tabular-nums">
                      {r.value_raw} {r.unit}
                    </td>
                    <td className="py-3 pr-4 text-ink-muted dark:text-ink-dark-muted">{r.reference_range || "—"}</td>
                    <td className="py-3 pr-4 tabular-nums text-ink-muted dark:text-ink-dark-muted">
                      {r.measured_date || "—"}
                    </td>
                    <td className="py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${FLAG_CLS[r.flag] || FLAG_CLS.UNKNOWN}`}>
                        {r.flag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Upcoming Phases Modules */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { icon: BookMarked, phase: "Fase 2", title: t("life.next.obsidianTitle"), body: t("life.next.obsidianBody") },
          { icon: Activity, phase: "Fase 3", title: t("life.next.healthTitle"), body: t("life.next.healthBody") },
          { icon: Smartphone, phase: "Fase 4", title: t("life.next.mobileTitle"), body: t("life.next.mobileBody") },
        ].map(({ icon: Icon, phase, title, body }) => (
          <Card key={title} className="border-dashed">
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-spark-soft text-spark dark:bg-spark-dark/15 dark:text-spark-dark">
                <Icon size={17} />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted dark:bg-paper-dark dark:text-ink-dark-muted">
                <Sparkles size={11} /> {phase}
              </span>
            </div>
            <h3 className="mt-3 font-serif text-lg font-medium text-ink dark:text-ink-dark">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">{body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
