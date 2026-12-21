import { BellRing, Settings2, Smartphone, Volume2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

function Switch({ id, checked, onChange, disabled = false, label, hint }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p id={`${id}-label`} className="text-sm font-semibold text-forest-900">{label}</p>
        {hint && <p id={`${id}-hint`} className="mt-0.5 text-xs leading-5 text-slate-600">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? "bg-alert-primary" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

export default function NotificationSettingsCard({
  settings,
  onChange,
  permission,
  onEnableDevice,
  onTest,
  voiceMissing,
}) {
  const { t } = useTranslation();
  const deviceAllowed = permission === "granted";

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card" aria-labelledby="alert-settings-title">
      <h2 id="alert-settings-title" className="flex items-center gap-2 text-lg font-bold text-forest-900">
        <Settings2 size={18} aria-hidden="true" />
        {t("notificationsPage.settings.title")}
      </h2>

      <div className="mt-2 divide-y divide-slate-100">
        <Switch
          id="alert-voice"
          checked={settings.voice}
          onChange={(voice) => onChange({ ...settings, voice })}
          label={t("notificationsPage.settings.voice")}
          hint={t("notificationsPage.settings.voiceHint")}
        />
        <Switch
          id="alert-emergency-voice"
          checked={settings.emergencyVoice}
          onChange={(emergencyVoice) => onChange({ ...settings, emergencyVoice })}
          label={t("notificationsPage.settings.emergencyVoice")}
          hint={t("notificationsPage.settings.emergencyVoiceHint")}
        />
        {deviceAllowed ? (
          <Switch
            id="alert-device"
            checked={settings.device}
            onChange={(device) => onChange({ ...settings, device })}
            label={t("notificationsPage.settings.device")}
            hint={t("notificationsPage.settings.deviceHint")}
          />
        ) : (
          <div className="py-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-forest-900">
              <Smartphone size={16} aria-hidden="true" />
              {t("notificationsPage.settings.device")}
            </p>
            <p className="mt-0.5 text-xs leading-5 text-slate-600">
              {permission === "denied"
                ? t("notificationsPage.settings.deviceBlocked")
                : permission === "unsupported"
                  ? t("notificationsPage.settings.deviceUnsupported")
                  : t("notificationsPage.settings.deviceHint")}
            </p>
            {permission === "default" && (
              <button
                type="button"
                onClick={onEnableDevice}
                className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-xl bg-alert-primary px-4 text-sm font-semibold text-white hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
              >
                <BellRing size={16} aria-hidden="true" />
                {t("notificationsPage.settings.deviceTurnOn")}
              </button>
            )}
          </div>
        )}
      </div>

      {voiceMissing && (
        <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900" role="note">
          {t("notificationsPage.settings.noVoice")}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onTest}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-forest-200 bg-white px-4 text-sm font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
        >
          <Volume2 size={16} aria-hidden="true" />
          {t("notificationsPage.settings.test")}
        </button>
        <Link
          to="/settings"
          className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-semibold text-forest-800 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
        >
          {t("notificationsPage.settings.moreSettings")}
        </Link>
      </div>
    </section>
  );
}
