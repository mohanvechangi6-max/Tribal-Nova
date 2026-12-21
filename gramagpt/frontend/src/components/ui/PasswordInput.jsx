import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Input from "./Input";

/** Password field with a show / hide toggle (same look as the register page). */
export default function PasswordInput({ className = "", label, hideLabel = false, ...props }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const toggleLabel = t(visible ? "auth.hidePassword" : "auth.showPassword");
  return (
    <div className="relative">
      <Input {...props} label={label} hideLabel={hideLabel} type={visible ? "text" : "password"} className={`pr-11 ${className}`} />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        className={`absolute right-3 ${label && !hideLabel ? "top-8" : "top-1.5"} grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-forest-50 hover:text-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600`}
        aria-label={toggleLabel}
        aria-pressed={visible}
        title={toggleLabel}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
