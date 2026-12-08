import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  Check,
  Copy,
  KeyRound,
  Mail,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  Wifi,
} from "lucide-react";

import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { auth, invitations, mailboxesApi, trustedSourcesApi } from "../api/endpoints";
import { formatApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import i18n from "../i18n";

const TABS = [
  { id: "general", icon: SlidersHorizontal, key: "settings.tabs.general" },
  { id: "mail", icon: Mail, key: "settings.tabs.mail" },
  { id: "telegram", icon: Send, key: "settings.tabs.telegram" },
  { id: "invites", icon: UserPlus, key: "settings.tabs.invites" },
];

const fieldCls =
  "h-11 w-full rounded-xl border border-hairline bg-paper/60 px-3.5 text-sm text-ink outline-none transition focus:border-accent focus:bg-surface dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark dark:focus:bg-surface-dark";

function ToggleRow({ checked, onChange, label, hint }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-hairline/80 bg-paper/50 px-3.5 py-3 dark:border-hairline-dark/80 dark:bg-paper-dark/40">
      <div className="min-w-0">
        <span className="block text-sm font-medium text-ink dark:text-ink-dark">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink-muted dark:text-ink-dark-muted">{hint}</span>}
      </div>
      <span className="relative mt-0.5 inline-flex shrink-0 items-center">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-hairline transition-colors peer-checked:bg-accent dark:bg-hairline-dark dark:peer-checked:bg-accent-dark" />
        <span className="pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform peer-checked:translate-x-5 dark:bg-[#0f111a]" />
      </span>
    </label>
  );
}

export default function Settings() {
  const { t } = useTranslation();
  const { refreshUser } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const reqTab = params.get("tab");
  const activeTab = TABS.some((x) => x.id === reqTab) ? reqTab : "general";

  const setTab = (id) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (id === "general") n.delete("tab");
      else n.set("tab", id);
      return n;
    }, { replace: true });
  };

  const meQ = useQuery({ queryKey: ["me"], queryFn: auth.me });
  const me = meQ.data;

  // General form state
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("es");
  const [timeoutMin, setTimeoutMin] = useState("30");
  const [piiOn, setPiiOn] = useState(true);
  const [nationalId, setNationalId] = useState("");
  const [ignoreFinance, setIgnoreFinance] = useState(true);
  const [tgAlerts, setTgAlerts] = useState(true);
  const [consentHealth, setConsentHealth] = useState(false);
  const [savedGen, setSavedGen] = useState(false);

  useEffect(() => {
    if (!me) return;
    setFirstName(me.first_name || "");
    setEmail(me.email || "");
    setLanguage(me.language || "es");
    setTimeoutMin(String(me.session_timeout_minutes || 30));
    setPiiOn(me.pii_redaction_enabled ?? true);
    setIgnoreFinance(me.ignore_finance_emails ?? true);
    setTgAlerts(me.telegram_alerts_enabled ?? true);
    setConsentHealth(Boolean(me.consent_sensitive_health));
  }, [me]);

  const saveGen = useMutation({
    mutationFn: () =>
      auth.updateMe({
        first_name: firstName,
        email,
        language,
        session_timeout_minutes: Number(timeoutMin),
        pii_redaction_enabled: piiOn,
        ...(nationalId.trim() ? { national_id: nationalId.trim() } : {}),
        ignore_finance_emails: ignoreFinance,
        telegram_alerts_enabled: tgAlerts,
        consent_sensitive_health: consentHealth,
      }),
    onSuccess: async (updated) => {
      setNationalId("");
      setSavedGen(true);
      i18n.changeLanguage(updated.language);
      qc.invalidateQueries({ queryKey: ["me"] });
      await refreshUser();
      setTimeout(() => setSavedGen(false), 2500);
    },
  });

  // Mailboxes & Trusted Sources
  const mbQ = useQuery({ queryKey: ["mailboxes"], queryFn: () => mailboxesApi.list(), enabled: activeTab === "mail" });
  const tsQ = useQuery({ queryKey: ["trusted-sources"], queryFn: () => trustedSourcesApi.list(), enabled: activeTab === "mail" });
  const [mbName, setMbName] = useState("Gmail personal");
  const [mbUser, setMbUser] = useState("");
  const [mbPass, setMbPass] = useState("");
  const [mbPdfPass, setMbPdfPass] = useState("");
  const [mbNotice, setMbNotice] = useState("");

  const createMb = useMutation({
    mutationFn: () =>
      mailboxesApi.create({
        name: mbName.trim() || "Gmail",
        username: mbUser.trim(),
        password: mbPass,
        pdf_passwords: mbPdfPass,
        imap_host: "imap.gmail.com",
        imap_port: 993,
      }),
    onSuccess: () => {
      setMbUser("");
      setMbPass("");
      setMbPdfPass("");
      qc.invalidateQueries({ queryKey: ["mailboxes"] });
    },
  });
  const testMb = useMutation({
    mutationFn: (id) => mailboxesApi.test(id),
    onSuccess: (d) => setMbNotice(`✓ ${d.folder}: ${d.messages} mensajes`),
    onError: (e) => setMbNotice(`✗ ${formatApiError(e)}`),
  });
  const scanMb = useMutation({
    mutationFn: (id) => mailboxesApi.scan(id),
    onSuccess: () => setMbNotice(t("settings.mail.scanQueued")),
  });
  const delMb = useMutation({
    mutationFn: (id) => mailboxesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mailboxes"] }),
  });

  const [tsName, setTsName] = useState("");
  const [tsAddr, setTsAddr] = useState("");
  const [tsKind, setTsKind] = useState("MEDICAL_LAB");
  const createTs = useMutation({
    mutationFn: () => trustedSourcesApi.create({ name: tsName.trim(), email_or_domain: tsAddr.trim(), kind: tsKind }),
    onSuccess: () => {
      setTsName("");
      setTsAddr("");
      qc.invalidateQueries({ queryKey: ["trusted-sources"] });
    },
  });
  const delTs = useMutation({
    mutationFn: (id) => trustedSourcesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trusted-sources"] }),
  });

  // Telegram Hermes DRF Token
  const tokQ = useQuery({ queryKey: ["api-token"], queryFn: auth.getApiToken, enabled: activeTab === "telegram" });
  const rotTok = useMutation({
    mutationFn: auth.rotateApiToken,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-token"] }),
  });
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Invitations
  const invQ = useQuery({ queryKey: ["invitations"], queryFn: invitations.list, enabled: activeTab === "invites" });
  const [invEmail, setInvEmail] = useState("");
  const [invLink, setInvLink] = useState("");
  const createInv = useMutation({
    mutationFn: () => invitations.create(invEmail.trim()),
    onSuccess: (d) => {
      setInvEmail("");
      setInvLink(d.link);
      qc.invalidateQueries({ queryKey: ["invitations"] });
    },
  });
  const revokeInv = useMutation({
    mutationFn: (id) => invitations.revoke(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invitations"] }),
  });

  const mbRows = mbQ.data?.results ?? mbQ.data ?? [];
  const tsRows = tsQ.data?.results ?? tsQ.data ?? [];
  const invRows = invQ.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-dark-faint">
            {t("settings.kicker")}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
            {t("settings.title")}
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

      {/* TAB 1: GENERAL & PRIVACY */}
      {activeTab === "general" && (
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveGen.mutate();
            }}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                  {t("settings.name")}
                </label>
                <input className={fieldCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                  {t("settings.email")}
                </label>
                <input className={fieldCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                  {t("settings.language")}
                </label>
                <select className={fieldCls} value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                  {t("settings.sessionTimeout")}
                </label>
                <select className={fieldCls} value={timeoutMin} onChange={(e) => setTimeoutMin(e.target.value)}>
                  {[5, 10, 15, 20, 30].map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-hairline pt-4 dark:border-hairline-dark">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
                <ShieldCheck size={14} /> {t("settings.privacySection")}
              </div>
              <ToggleRow
                checked={piiOn}
                onChange={setPiiOn}
                label={t("settings.piiLabel")}
                hint={t("settings.piiHint")}
              />
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-ink-muted dark:text-ink-dark-muted">
                  {t("settings.nationalId")} {me?.has_national_id ? "✓" : ""}
                </label>
                <input
                  type="password"
                  className={fieldCls}
                  placeholder={me?.has_national_id ? "•••••••• (guardada cifrada)" : t("settings.nationalIdPlaceholder")}
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                />
              </div>
              <ToggleRow
                checked={ignoreFinance}
                onChange={setIgnoreFinance}
                label={t("settings.ignoreFinanceLabel")}
                hint={t("settings.ignoreFinanceHint")}
              />
              <ToggleRow
                checked={tgAlerts}
                onChange={setTgAlerts}
                label={t("settings.tgAlertsLabel")}
              />
              <ToggleRow
                checked={consentHealth}
                onChange={setConsentHealth}
                label={t("settings.consentHealthLabel")}
                hint={t("settings.consentHealthHint")}
              />
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saveGen.isPending}>
                {saveGen.isPending ? t("common.saving") : t("common.save")}
              </Button>
              {savedGen && (
                <span className="inline-flex items-center gap-1 text-sm font-medium text-health dark:text-health-dark">
                  <Check size={15} /> {t("common.saved")}
                </span>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* TAB 2: MAILBOXES & TRUSTED SOURCES */}
      {activeTab === "mail" && (
        <div className="space-y-5">
          <Card>
            <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("settings.mail.title")}</h2>
            <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("settings.mail.hint")}</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mbUser.trim() && mbPass) createMb.mutate();
              }}
              className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input className={`${fieldCls} sm:col-span-3`} placeholder="Nombre" value={mbName} onChange={(e) => setMbName(e.target.value)} />
              <input className={`${fieldCls} sm:col-span-3`} type="email" placeholder="tu@gmail.com" value={mbUser} onChange={(e) => setMbUser(e.target.value)} required />
              <input className={`${fieldCls} sm:col-span-3`} type="password" placeholder={t("settings.mail.appPassword")} value={mbPass} onChange={(e) => setMbPass(e.target.value)} required />
              <input className={`${fieldCls} sm:col-span-3`} type="password" placeholder={t("settings.mail.pdfPasswords")} value={mbPdfPass} onChange={(e) => setMbPdfPass(e.target.value)} />
              <div className="sm:col-span-12">
                <Button type="submit" disabled={createMb.isPending}>
                  <Plus size={15} /> {t("settings.mail.connect")}
                </Button>
              </div>
            </form>

            {mbNotice && <p className="mb-3 text-xs font-semibold text-accent dark:text-accent-dark">{mbNotice}</p>}

            <div className="divide-y divide-hairline dark:divide-hairline-dark">
              {mbRows.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-medium text-ink dark:text-ink-dark">
                      {m.name} · <span className="text-ink-muted dark:text-ink-dark-muted">{m.username}</span>
                    </p>
                    <p className="text-xs text-ink-faint dark:text-ink-dark-faint">
                      {m.last_status} {m.last_error ? `· ${m.last_error}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button variant="secondary" className="h-8 px-2.5 text-xs" onClick={() => testMb.mutate(m.id)}>
                      <Wifi size={13} /> {t("settings.mail.test")}
                    </Button>
                    <Button variant="secondary" className="h-8 px-2.5 text-xs" onClick={() => scanMb.mutate(m.id)}>
                      <RefreshCw size={13} /> {t("settings.mail.scan")}
                    </Button>
                    <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => delMb.mutate(m.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("settings.trusted.title")}</h2>
            <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("settings.trusted.hint")}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (tsName.trim() && tsAddr.trim()) createTs.mutate();
              }}
              className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input className={`${fieldCls} sm:col-span-4`} placeholder={t("settings.trusted.namePlaceholder")} value={tsName} onChange={(e) => setTsName(e.target.value)} required />
              <input className={`${fieldCls} sm:col-span-4`} placeholder={t("settings.trusted.domainPlaceholder")} value={tsAddr} onChange={(e) => setTsAddr(e.target.value)} required />
              <select className={`${fieldCls} sm:col-span-2`} value={tsKind} onChange={(e) => setTsKind(e.target.value)}>
                <option value="MEDICAL_LAB">Lab</option>
                <option value="DOCTOR">Doctor</option>
                <option value="EPS">EPS</option>
                <option value="VIP_PERSON">VIP</option>
                <option value="SCHOOL">Colegio</option>
                <option value="GOVERNMENT">Gobierno</option>
              </select>
              <Button type="submit" className="sm:col-span-2">
                <Plus size={15} /> {t("common.add")}
              </Button>
            </form>

            <div className="divide-y divide-hairline dark:divide-hairline-dark">
              {tsRows.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-ink dark:text-ink-dark">{s.name}</span>{" "}
                    <span className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">{s.email_or_domain}</span>{" "}
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
                      {s.kind}
                    </span>
                  </div>
                  <Button variant="ghost" className="h-8 px-2 text-danger dark:text-danger-dark" onClick={() => delTs.mutate(s.id)}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: TELEGRAM / HERMES LINKING */}
      {activeTab === "telegram" && (
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent dark:bg-accent-dark/15 dark:text-accent-dark">
              <KeyRound size={18} />
            </span>
            <div>
              <h2 className="font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("settings.telegram.title")}</h2>
              <p className="text-sm text-ink-muted dark:text-ink-dark-muted">{t("settings.telegram.hint")}</p>
            </div>
          </div>

          {tokQ.data?.token && (
            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={`/vincular_hinton ${tokQ.data.token}`}
                  className={`${fieldCls} font-mono text-xs`}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={async () => {
                    await navigator.clipboard.writeText(`/vincular_hinton ${tokQ.data.token}`);
                    setCopiedCmd(true);
                    setTimeout(() => setCopiedCmd(false), 2000);
                  }}
                >
                  {copiedCmd ? <Check size={15} /> : <Copy size={15} />}
                  {copiedCmd ? t("about.creator.copied") : t("about.creator.copy")}
                </Button>
                <Button type="button" variant="ghost" onClick={() => rotTok.mutate()}>
                  <RefreshCw size={15} /> {t("settings.telegram.rotate")}
                </Button>
              </div>
              <p className="text-xs text-ink-faint dark:text-ink-dark-faint">{t("settings.telegram.steps")}</p>
            </div>
          )}
        </Card>
      )}

      {/* TAB 4: INVITATIONS */}
      {activeTab === "invites" && (
        <Card>
          <h2 className="mb-1 font-serif text-xl font-medium text-ink dark:text-ink-dark">{t("settings.invites.title")}</h2>
          <p className="mb-4 text-sm text-ink-muted dark:text-ink-dark-muted">{t("settings.invites.hint")}</p>

          {me?.can_invite || me?.invite_role === "OWNER" ? (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (invEmail.trim()) createInv.mutate();
                }}
                className="mb-4 flex max-w-lg gap-2"
              >
                <input
                  type="email"
                  required
                  className={fieldCls}
                  placeholder="amigo@ejemplo.com"
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                />
                <Button type="submit" disabled={createInv.isPending}>
                  {t("settings.invites.create")}
                </Button>
              </form>

              {invLink && (
                <div className="mb-4 rounded-xl border border-accent/30 bg-accent-soft/50 p-3 text-xs dark:border-accent-dark/30 dark:bg-accent-dark/10">
                  <p className="mb-1 font-semibold text-accent dark:text-accent-dark">{t("settings.invites.linkReady")}</p>
                  <code className="block break-all">{invLink}</code>
                </div>
              )}

              <div className="divide-y divide-hairline dark:divide-hairline-dark">
                {invRows.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                    <div>
                      <span className="font-medium text-ink dark:text-ink-dark">{inv.email}</span>{" "}
                      <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-semibold dark:bg-paper-dark">
                        {inv.status}
                      </span>
                    </div>
                    {inv.status === "PENDING" && (
                      <Button variant="ghost" className="h-8 text-xs text-danger dark:text-danger-dark" onClick={() => revokeInv.mutate(inv.id)}>
                        {t("settings.invites.revoke")}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-ink-muted dark:text-ink-dark-muted">{t("settings.invites.noPermission")}</p>
          )}
        </Card>
      )}
    </div>
  );
}
