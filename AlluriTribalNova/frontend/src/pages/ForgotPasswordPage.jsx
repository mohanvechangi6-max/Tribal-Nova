import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import GlassCard from "../components/ui/GlassCard";
import Input from "../components/ui/Input";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../utils/apiError";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setEmailError("");
    setFormError("");
    setMessage("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(t("auth.emailInvalid"));
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.forgotPassword(email.trim());
      setMessage(result.message || t("auth.forgotSuccess"));
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, t("auth.unexpectedError")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassCard className="w-full max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-forest-900">{t("auth.forgotTitle")}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">{t("auth.forgotDescription")}</p>
      {formError && (
        <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {formError}
        </p>
      )}
      {message && (
        <p className="mt-5 rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900" role="status">
          {message}
        </p>
      )}
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
        <Input
          label={t("auth.email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailError("");
          }}
          error={emailError}
          required
        />
        <Button type="submit" className="w-full" isLoading={submitting}>
          {submitting ? t("auth.loading") : t("auth.forgotSubmit")}
        </Button>
      </form>
      <p className="mt-6 text-center">
        <Link to="/login" className="text-sm font-bold text-forest-700 underline-offset-4 hover:underline">
          {t("auth.backToLogin")}
        </Link>
      </p>
    </GlassCard>
  );
}

