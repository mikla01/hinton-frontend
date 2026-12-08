import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";
import { invitations } from "../api/endpoints";
import { formatApiError } from "../api/client";

export default function AcceptInvite() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";

  const [info, setInfo] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setInvalid(true);
      return;
    }
    invitations
      .inspect(token)
      .then((d) => setInfo(d))
      .catch(() => setInvalid(true));
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await invitations.accept({ token, username, first_name: firstName, password });
      navigate("/login", { replace: true, state: { username, inviteOk: true } });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const inputCls =
    "h-11 w-full rounded-xl border border-hairline bg-paper/60 px-3.5 text-sm text-ink outline-none focus:border-accent dark:border-hairline-dark dark:bg-paper-dark/60 dark:text-ink-dark dark:focus:border-accent-dark";

  return (
    <div className="flex min-h-full items-center justify-center bg-paper p-5 dark:bg-paper-dark">
      <div className="bento-card w-full max-w-md rounded-3xl p-7">
        <div className="mb-6 flex items-center gap-3">
          <Logo size={40} />
          <div>
            <h1 className="font-serif text-2xl font-medium text-ink dark:text-ink-dark">
              {t("acceptInvite.title")}
            </h1>
            {info && (
              <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                {t("acceptInvite.subtitle", { name: info.invited_by })}
              </p>
            )}
          </div>
        </div>

        {invalid ? (
          <div className="space-y-4">
            <p className="text-sm text-danger dark:text-danger-dark">{t("acceptInvite.invalid")}</p>
            <Link to="/login" className="text-sm font-semibold text-accent hover:underline dark:text-accent-dark">
              {t("about.publicBar.backToLogin")}
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3.5">
            {info?.email && (
              <input className={`${inputCls} opacity-75`} value={info.email} readOnly />
            )}
            <input
              className={inputCls}
              placeholder={t("acceptInvite.firstName")}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              className={inputCls}
              placeholder={t("acceptInvite.username")}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              className={inputCls}
              type="password"
              placeholder={t("login.password")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-sm text-danger dark:text-danger-dark">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? t("common.saving") : t("acceptInvite.submit")}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
