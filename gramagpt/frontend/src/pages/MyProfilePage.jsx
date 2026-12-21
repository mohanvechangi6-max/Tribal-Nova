import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, KeyRound, Mail, Phone, ShieldCheck, UserRound, UserRoundPen, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { uploadedImageUrl } from "../services/mediaService";
import { useToast } from "../components/ui/ToastProvider";
import CameraCaptureModal, { canUseLiveCamera } from "../components/profile/CameraCaptureModal";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Select from "../components/ui/Select";
import { getApiErrorMessage } from "../utils/apiError";

const emptyProfile = { name: "", email: "", phone: "", preferredLanguage: "te" };

export default function MyProfilePage() {
  const { t } = useTranslation();
  const { user, updateAvatar, updateProfile, changePassword } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(emptyProfile);
  const [profileError, setProfileError] = useState("");
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const photoMenuRef = useRef(null);
  const uploadInputRef = useRef(null);
  const captureInputRef = useRef(null);
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      preferredLanguage: user.preferredLanguage || "te",
    });
  }, [user]);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  useEffect(() => {
    if (!photoMenuOpen) return undefined;
    const closeOnOutside = (event) => {
      if (!photoMenuRef.current?.contains(event.target)) setPhotoMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setPhotoMenuOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [photoMenuOpen]);

  const updateProfileField = (event) => {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
    setProfileErrors((current) => ({ ...current, [event.target.name]: "" }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!profile.name.trim()) nextErrors.name = t("auth.required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      nextErrors.email = t("auth.emailInvalid");
    }
    if (!/^\+?[0-9\s()-]{7,20}$/.test(profile.phone.trim())) {
      nextErrors.phone = t("auth.phoneInvalid");
    }
    setProfileErrors(nextErrors);
    setProfileError("");
    if (Object.keys(nextErrors).length) return;

    setSavingProfile(true);
    try {
      await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        preferredLanguage: profile.preferredLanguage,
      });
      notify(t("profilePage.saved"), { type: "success" });
    } catch (error) {
      setProfileError(getApiErrorMessage(error, t("auth.unexpectedError")));
    } finally {
      setSavingProfile(false);
    }
  };

  const selectAvatarFile = (file) => {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setAvatarError(t("profilePage.photoInvalid"));
      setAvatarFile(null);
      return;
    }

    setAvatarError("");
    setAvatarFile(file);
  };

  const handleAvatarSelection = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    selectAvatarFile(file);
  };

  const openUpload = () => {
    setPhotoMenuOpen(false);
    uploadInputRef.current?.click();
  };

  const openCamera = () => {
    setPhotoMenuOpen(false);
    // No live camera (e.g. plain http on a phone): the native picker can still open the camera.
    if (canUseLiveCamera()) setCameraOpen(true);
    else captureInputRef.current?.click();
  };

  const cancelAvatar = () => {
    setAvatarFile(null);
    setAvatarError("");
  };

  const handleAvatarSubmit = async (event) => {
    event.preventDefault();
    if (!avatarFile) return;

    setSavingAvatar(true);
    setAvatarError("");
    try {
      await updateAvatar(avatarFile);
      setAvatarFile(null);
      notify(t("profilePage.photoSaved"), { type: "success" });
    } catch (error) {
      setAvatarError(getApiErrorMessage(error, t("auth.unexpectedError")));
    } finally {
      setSavingAvatar(false);
    }
  };

  const updatePasswordField = (event) => {
    setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }));
    setPasswordErrors((current) => ({ ...current, [event.target.name]: "" }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!passwords.currentPassword) nextErrors.currentPassword = t("auth.required");
    if (passwords.newPassword.length < 12) {
      nextErrors.newPassword = t("auth.passwordMin");
    }
    if (passwords.newPassword !== passwords.confirmNewPassword) {
      nextErrors.confirmNewPassword = t("auth.passwordMismatch");
    }
    setPasswordErrors(nextErrors);
    setPasswordError("");
    if (Object.keys(nextErrors).length) return;

    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      notify(t("profilePage.passwordChanged"), { type: "success" });
      navigate("/login", { replace: true });
    } catch (error) {
      setPasswordError(getApiErrorMessage(error, t("auth.unexpectedError")));
    } finally {
      setSavingPassword(false);
    }
  };

  const avatarSrc = avatarPreview || (user?.avatarUrl ? uploadedImageUrl(user.avatarUrl) : "");
  const fileInputProps = {
    type: "file",
    accept: "image/jpeg,image/png,image/webp",
    className: "sr-only",
    tabIndex: -1,
    "aria-hidden": true,
    onChange: handleAvatarSelection,
    disabled: savingAvatar,
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <section className="relative z-10 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 p-5 text-white shadow-card sm:p-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl" />
        </div>

        <div className="relative">
          <h1 className="text-2xl font-bold sm:text-3xl">{t("profilePage.title")}</h1>
          <p className="mt-1 text-sm leading-6 text-emerald-50">{t("profilePage.description")}</p>
        </div>

        <div className="relative mt-6 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0" ref={photoMenuRef}>
            <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full bg-white/20 ring-4 ring-white/80 shadow-xl sm:h-32 sm:w-32">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
              ) : (
                <UserRound size={56} className="text-white/90" aria-hidden="true" />
              )}
            </div>
            <button
              type="button"
              onClick={() => setPhotoMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={photoMenuOpen}
              aria-label={t("profilePage.changePhoto")}
              title={t("profilePage.changePhoto")}
              disabled={savingAvatar}
              className="absolute bottom-0 right-0 grid h-11 w-11 place-items-center rounded-full bg-white text-emerald-700 shadow-lg ring-4 ring-teal-600 transition hover:scale-105 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-amber-300 disabled:opacity-60"
            >
              <Camera size={20} aria-hidden="true" />
            </button>

            {photoMenuOpen && (
              <div
                role="menu"
                aria-label={t("profilePage.photoMenu")}
                className="absolute left-1/2 top-full z-20 mt-3 w-64 -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-100 bg-white p-1.5 text-left text-slate-800 shadow-2xl sm:left-0 sm:translate-x-0"
              >
                <button type="button" role="menuitem" onClick={openCamera} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-none">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700" aria-hidden="true"><Camera size={19} /></span>
                  <span>
                    <span className="block text-sm font-bold">{t("profilePage.takePhoto")}</span>
                    <span className="block text-xs text-slate-500">{t("profilePage.takePhotoHint")}</span>
                  </span>
                </button>
                <button type="button" role="menuitem" onClick={openUpload} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-700" aria-hidden="true"><ImageUp size={19} /></span>
                  <span>
                    <span className="block text-sm font-bold">{t("profilePage.uploadPhoto")}</span>
                    <span className="block text-xs text-slate-500">{t("profilePage.uploadPhotoHint")}</span>
                  </span>
                </button>
              </div>
            )}
            <input ref={uploadInputRef} name="avatar" {...fileInputProps} />
            <input ref={captureInputRef} name="avatarCamera" capture="user" {...fileInputProps} />
          </div>

          <div className="min-w-0">
            <p className="break-words text-2xl font-bold">{user?.name}</p>
            <div className="mt-2 flex flex-col gap-1 text-sm text-emerald-50 sm:flex-row sm:flex-wrap sm:gap-x-5">
              {user?.email && <span className="inline-flex items-center justify-center gap-1.5 break-all sm:justify-start"><Mail size={15} aria-hidden="true" />{user.email}</span>}
              {user?.phone && <span className="inline-flex items-center justify-center gap-1.5 sm:justify-start"><Phone size={15} aria-hidden="true" />{user.phone}</span>}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="sr-only">{t("profilePage.roles")}:</span>
              {user?.roles?.map((role) => (
                <span key={role} className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/40">
                  <ShieldCheck size={13} aria-hidden="true" />{role}
                </span>
              ))}
            </div>
          </div>
        </div>

        {(avatarFile || avatarError) && (
          <form onSubmit={handleAvatarSubmit} className="relative mt-6 flex flex-col gap-3 rounded-2xl bg-white/95 p-3 text-slate-800 shadow-lg sm:flex-row sm:items-center">
            {avatarError ? (
              <p className="flex-1 text-sm font-medium text-red-700" role="alert">{avatarError}</p>
            ) : (
              <p className="flex-1 text-sm font-medium text-emerald-900" role="status">{t("profilePage.newPhotoReady")}</p>
            )}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={cancelAvatar} disabled={savingAvatar}>
                <X size={16} aria-hidden="true" />{t("profilePage.cancel")}
              </Button>
              {avatarFile && (
                <Button type="submit" size="sm" isLoading={savingAvatar}>
                  {t("profilePage.savePhoto")}
                </Button>
              )}
            </div>
          </form>
        )}
      </section>

      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={selectAvatarFile}
        onUploadInstead={() => uploadInputRef.current?.click()}
      />

      <Card className="border-t-4 border-t-emerald-500">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-soft">
            <UserRoundPen size={21} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-forest-900">{t("profilePage.personalDetails")}</h2>
            <p className="text-sm text-slate-600">{t("profilePage.personalDetailsNote")}</p>
          </div>
        </div>
        {profileError && (
          <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {profileError}
          </p>
        )}
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleProfileSubmit} noValidate>
          <Input
            label={t("auth.name")}
            name="name"
            autoComplete="name"
            value={profile.name}
            onChange={updateProfileField}
            error={profileErrors.name}
            required
          />
          <Input
            label={t("auth.email")}
            name="email"
            type="email"
            autoComplete="email"
            value={profile.email}
            onChange={updateProfileField}
            error={profileErrors.email}
            required
          />
          <Input
            label={t("auth.phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            value={profile.phone}
            onChange={updateProfileField}
            error={profileErrors.phone}
            required
          />
          <Select
            label={t("profilePage.preferredLanguage")}
            name="preferredLanguage"
            value={profile.preferredLanguage}
            onChange={updateProfileField}
          >
            <option value="te">తెలుగు</option>
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
          </Select>
          <div className="sm:col-span-2">
            <Button type="submit" isLoading={savingProfile}>
              {t("profilePage.save")}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="border-t-4 border-t-amber-500">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-soft">
            <KeyRound size={21} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-forest-900">{t("profilePage.changePassword")}</h2>
            <p className="text-sm text-slate-600">{t("profilePage.passwordSecurityNote")}</p>
          </div>
        </div>
        {passwordError && (
          <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {passwordError}
          </p>
        )}
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handlePasswordSubmit} noValidate>
          <PasswordInput
            label={t("auth.currentPassword")}
            name="currentPassword"
            autoComplete="current-password"
            value={passwords.currentPassword}
            onChange={updatePasswordField}
            error={passwordErrors.currentPassword}
            required
          />
          <div className="hidden sm:block" aria-hidden="true" />
          <PasswordInput
            label={t("auth.newPassword")}
            name="newPassword"
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={updatePasswordField}
            error={passwordErrors.newPassword}
            required
          />
          <PasswordInput
            label={t("auth.confirmNewPassword")}
            name="confirmNewPassword"
            autoComplete="new-password"
            value={passwords.confirmNewPassword}
            onChange={updatePasswordField}
            error={passwordErrors.confirmNewPassword}
            required
          />
          <div className="sm:col-span-2">
            <Button type="submit" isLoading={savingPassword}>
              <ShieldCheck size={18} aria-hidden="true" />
              {t("profilePage.savePassword")}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
