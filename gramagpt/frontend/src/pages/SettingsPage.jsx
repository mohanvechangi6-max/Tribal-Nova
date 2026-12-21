import { useEffect, useState } from "react";
import { Bell, Languages, MonitorCog, Type } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastProvider";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import { getApiErrorMessage } from "../utils/apiError";

const defaultPreferences = {
  preferredLanguage: "te",
  theme: "system",
  textSize: "normal",
  notificationPreferences: { inApp: true, email: true },
};

export default function SettingsPage() {
  const { t } = useTranslation();
  const { user, updateSettings } = useAuth();
  const { notify } = useToast();
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setPreferences({
      preferredLanguage: user.preferredLanguage || "te",
      theme: user.settings?.theme || "system",
      textSize: user.settings?.textSize || "normal",
      notificationPreferences: {
        inApp: user.settings?.notificationPreferences?.inApp ?? true,
        email: user.settings?.notificationPreferences?.email ?? true,
      },
    });
  }, [user]);

  const updatePreference = (event) => {
    const { name, value } = event.currentTarget;
    setPreferences((current) => ({ ...current, [name]: value }));
  };

  const updateNotification = (event) => {
    const { checked, name } = event.target;
    setPreferences((current) => ({
      ...current,
      notificationPreferences: {
        ...current.notificationPreferences,
        [name]: checked,
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    const formData = new FormData(event.currentTarget);
    try {
      await updateSettings({
        preferredLanguage: formData.get("preferredLanguage"),
        settings: {
          theme: formData.get("theme"),
          textSize: formData.get("textSize"),
          notificationPreferences: {
            inApp: formData.get("inApp") === "on",
            email: formData.get("email") === "on",
          },
        },
      });
      notify(t("settingsPage.saved"), { type: "success" });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("auth.unexpectedError")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-forest-900">{t("settingsPage.title")}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{t("settingsPage.description")}</p>
      </header>
      <Card>
        {error && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}
        <form className="grid gap-6" onSubmit={handleSubmit}>
          <section aria-labelledby="language-heading" className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(14rem,0.8fr)] sm:items-end">
            <div className="flex items-center gap-3 sm:pb-2">
              <Languages className="text-forest-700" aria-hidden="true" />
              <h2 id="language-heading" className="font-bold text-forest-900">{t("settingsPage.language")}</h2>
            </div>
            <Select
              label={t("settingsPage.language")}
              name="preferredLanguage"
              value={preferences.preferredLanguage}
              onChange={updatePreference}
            >
              <option value="te">తెలుగు</option>
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
            </Select>
          </section>

          <section aria-labelledby="appearance-heading" className="grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <h2 id="appearance-heading" className="flex items-center gap-3 font-bold text-forest-900 sm:col-span-2">
              <MonitorCog className="text-forest-700" aria-hidden="true" />
              {t("settingsPage.appearance")}
            </h2>
            <Select label={t("settingsPage.theme")} name="theme" value={preferences.theme} onChange={updatePreference}>
              <option value="light">{t("settingsPage.light")}</option>
              <option value="dark">{t("settingsPage.dark")}</option>
              <option value="system">{t("settingsPage.system")}</option>
            </Select>
            <Select
              label={t("settingsPage.textSize")}
              name="textSize"
              value={preferences.textSize}
              onChange={updatePreference}
            >
              <option value="normal">{t("settingsPage.normal")}</option>
              <option value="large">{t("settingsPage.large")}</option>
              <option value="extra-large">{t("settingsPage.extraLarge")}</option>
            </Select>
            <p className="flex items-center gap-2 text-xs text-slate-500 sm:col-span-2">
              <Type size={16} aria-hidden="true" />
              {t("settingsPage.textSizeHelp")}
            </p>
          </section>

          <section aria-labelledby="notifications-heading" className="grid gap-4 border-t border-slate-100 pt-6">
            <h2 id="notifications-heading" className="flex items-center gap-3 font-bold text-forest-900">
              <Bell className="text-forest-700" aria-hidden="true" />
              {t("settingsPage.notifications")}
            </h2>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-medium text-slate-700 hover:bg-forest-50">
              <input
                type="checkbox"
                name="inApp"
                checked={preferences.notificationPreferences.inApp}
                onChange={updateNotification}
                className="h-5 w-5 accent-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
              />
              {t("settingsPage.inAppNotifications")}
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-medium text-slate-700 hover:bg-forest-50">
              <input
                type="checkbox"
                name="email"
                checked={preferences.notificationPreferences.email}
                onChange={updateNotification}
                className="h-5 w-5 accent-forest-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
              />
              {t("settingsPage.emailNotifications")}
            </label>
          </section>

          <div className="border-t border-slate-100 pt-5">
            <Button type="submit" isLoading={saving}>
              {t("settingsPage.save")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
