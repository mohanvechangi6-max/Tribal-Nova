import { useEffect, useState } from "react";
import { ArrowRight, LockKeyhole, Mail, Phone, UserPlus, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import AuthCard, { authButtonClass } from "../components/auth/AuthCard";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import { useToast } from "../components/ui/ToastProvider";
import { useAuth } from "../context/AuthContext";
import { getAuthErrorMessage } from "../utils/apiError";
import { warmUpApi } from "../services/api";

// Phones fill in numbers like "+91 98765 43210" or "098765-43210"; keep only the digits and a leading +.
function normalizePhone(value) {
  const compact = value.trim().replace(/[\s().-]/g, "");
  return compact.startsWith("+") ? compact : compact.replace(/^0+/, "");
}

const initialValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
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
    if (!values.name.trim()) nextErrors.name = t("auth.required");
    const email = values.email.trim();
    const phone = normalizePhone(values.phone);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = t("auth.emailInvalid");
    }
    if (!/^\+?[1-9]\d{9,14}$/.test(phone)) {
      nextErrors.phone = t("auth.phoneInvalid");
    }
    if (values.password.length < 6) nextErrors.password = t("auth.passwordMin");
    if (values.password !== values.confirmPassword) {
      nextErrors.confirmPassword = t("auth.passwordMismatch");
    }
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email,
        phone,
        password: values.password,
      });
      notify(t("auth.registerSuccess"), { type: "success" });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(getAuthErrorMessage(error, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard icon={UserPlus} title={t("auth.registerTitle")} description={t("auth.registerDescription")}>
      {formError && (
        <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {formError}
        </p>
      )}
      <form className="grid gap-3.5" onSubmit={handleSubmit} noValidate>
        <Input
          icon={UserRound}
          hideLabel
          label={t("auth.name")}
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={updateValue}
          error={errors.name}
          required
        />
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
        <Input
          icon={Phone}
          hideLabel
          label={t("auth.phone")}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={values.phone}
          onChange={updateValue}
          error={errors.phone}
          required
        />
        <PasswordInput
          icon={LockKeyhole}
          hideLabel
          label={t("auth.password")}
          name="password"
          autoComplete="new-password"
          value={values.password}
          onChange={updateValue}
          error={errors.password}
          required
        />
        <PasswordInput
          icon={LockKeyhole}
          hideLabel
          label={t("auth.confirmPassword")}
          name="confirmPassword"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={updateValue}
          error={errors.confirmPassword}
          required
        />
        <p className="-mt-1 px-1 text-xs text-slate-500">{t("auth.passwordHint")}</p>
        <Button type="submit" size="lg" className={`mt-1 ${authButtonClass}`} isLoading={submitting}>
          <UserPlus size={22} aria-hidden="true" />
          {submitting ? t("auth.loading") : t("auth.registerSubmit")}
          <ArrowRight size={22} aria-hidden="true" />
        </Button>
      </form>
      <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-700">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="inline-flex items-center gap-1 font-bold text-emerald-700 underline-offset-4 hover:underline">
          {t("auth.backToLogin")} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </p>
    </AuthCard>
  );
}
