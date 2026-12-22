import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, LogIn, Mail, UserPlus } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AuthCard, { authButtonClass } from "../components/auth/AuthCard";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastProvider";
import { getAuthErrorMessage } from "../utils/apiError";
import { warmUpApi } from "../services/api";

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void warmUpApi();
  }, []);

  const updateValue = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    // Phone keyboards often add a space after a suggested word, so check the trimmed value.
    const email = values.email.trim();
    if (!email) nextErrors.email = t("auth.required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = t("auth.emailInvalid");
    }
    if (!values.password) nextErrors.password = t("auth.required");
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email, password: values.password });
      notify(t("auth.loginSuccess"), { type: "success" });
      const from = location.state?.from;
      const destination = from?.pathname
        ? `${from.pathname}${from.search || ""}`
        : "/dashboard";
      navigate(destination, { replace: true });
    } catch (error) {
      setFormError(getAuthErrorMessage(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard icon={LogIn} title={t("auth.loginTitle")} description={t("auth.loginDescription")}>
      {formError && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {formError}
        </p>
      )}
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        <Input
          icon={Mail}
          hideLabel
          label={t("auth.email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={values.email}
          onChange={updateValue}
          error={errors.email}
          required
        />
        <PasswordInput
          icon={LockKeyhole}
          hideLabel
          label={t("auth.password")}
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={updateValue}
          error={errors.password}
          required
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="rounded-lg text-sm font-semibold text-forest-700 underline-offset-4 hover:underline">
            {t("auth.forgotLink")}
          </Link>
        </div>
        <Button type="submit" size="lg" className={authButtonClass} isLoading={submitting}>
          <LogIn size={22} aria-hidden="true" />
          {submitting ? t("auth.loading") : t("auth.loginSubmit")}
          <ArrowRight size={22} aria-hidden="true" />
        </Button>
      </form>
      <div className="mt-6 border-t border-slate-100 pt-5 text-center">
        <p className="text-sm text-slate-700">{t("auth.noAccount")}</p>
        <Link
          to="/register"
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-bold text-forest-800 shadow-sm transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <UserPlus size={18} aria-hidden="true" />
          {t("auth.createAccountLink")}
        </Link>
      </div>
    </AuthCard>
  );
}

