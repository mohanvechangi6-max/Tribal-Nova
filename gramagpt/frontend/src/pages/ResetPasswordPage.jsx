import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../utils/apiError";

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const tokenIsValid = /^[a-f\d]{64}$/i.test(token);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!tokenIsValid) nextErrors.token = t("auth.resetTokenInvalid");
    if (password.length < 12) nextErrors.password = t("auth.passwordMin");
    if (password !== confirmPassword) nextErrors.confirmPassword = t("auth.passwordMismatch");
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.resetPassword(token, password);
      setSuccess(true);
    } catch (error) {
      setFormError(getApiErrorMessage(error, t("auth.unexpectedError")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassCard className="w-full max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-forest-900">{t("auth.resetTitle")}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">{t("auth.resetDescription")}</p>
      {success ? (
        <div className="mt-6">
          <p className="rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900" role="status">
            {t("auth.resetSuccess")}
          </p>
          <Link to="/login" className="primary-button mt-5 w-full">
            {t("auth.backToLogin")}
          </Link>
        </div>
      ) : (
        <>
          {formError && (
            <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {formError}
            </p>
          )}
          {!tokenIsValid && (
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
              {t("auth.resetTokenInvalid")}
            </p>
          )}
          <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
            <PasswordInput
              label={t("auth.newPassword")}
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
              required
            />
            <PasswordInput
              label={t("auth.confirmNewPassword")}
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              error={errors.confirmPassword}
              required
            />
            <Button type="submit" className="w-full" disabled={!tokenIsValid} isLoading={submitting}>
              {submitting ? t("auth.loading") : t("auth.resetSubmit")}
            </Button>
          </form>
        </>
      )}
    </GlassCard>
  );
}

