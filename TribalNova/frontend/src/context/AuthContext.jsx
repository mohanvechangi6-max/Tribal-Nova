import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import i18n from "../i18n";
import { ACCESS_TOKEN_KEY } from "../services/api";
import { authService } from "../services/authService";
import { applyAccessibilitySettings } from "../utils/accessibilitySettings";
import { clearAnnounced } from "../utils/notificationAlerts";
import { clearNotificationStore } from "../utils/notificationStore";

const AuthContext = createContext(null);

function storeToken(token) {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

function clearStoredToken() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);

  const clearSession = useCallback(() => {
    clearStoredToken();
    // Saved alerts belong to the person who signed out; do not leave them on a shared phone.
    void clearNotificationStore();
    clearAnnounced();
    setUser(null);
    setSessionError(false);
  }, []);

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      clearSession();
      setLoading(false);
    };

    window.addEventListener("gramagpt:unauthorized", handleUnauthorized);

    const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return () => window.removeEventListener("gramagpt:unauthorized", handleUnauthorized);
    }

    authService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          if (currentUser.preferredLanguage) {
            void i18n.changeLanguage(currentUser.preferredLanguage);
          }
        }
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          setSessionError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.removeEventListener("gramagpt:unauthorized", handleUnauthorized);
    };
  }, [clearSession]);

  // The session could not be checked because there was no network: check again once it returns,
  // so live alerts and the rest of the app start working without a reload.
  useEffect(() => {
    if (!sessionError) return undefined;
    const retry = () => {
      authService
        .getCurrentUser()
        .then((currentUser) => {
          setUser(currentUser);
          setSessionError(false);
        })
        .catch(() => {});
    };
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [sessionError]);

  const theme = user?.settings?.theme || "system";
  const textSize = user?.settings?.textSize || "normal";

  useEffect(() => {
    const settings = { theme, textSize };
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const applySettings = () => applyAccessibilitySettings(settings);
    applySettings();

    if (theme !== "system") return undefined;

    mediaQuery.addEventListener("change", applySettings);
    return () => mediaQuery.removeEventListener("change", applySettings);
  }, [theme, textSize]);

  const login = useCallback(async (credentials) => {
    clearStoredToken();
    setUser(null);
    setSessionError(false);
    const session = await authService.login(credentials);
    storeToken(session.token);
    setUser(session.user);
    if (session.user.preferredLanguage) {
      await i18n.changeLanguage(session.user.preferredLanguage);
    }
    return session.user;
  }, []);

  const register = useCallback(async (details) => {
    clearStoredToken();
    setUser(null);
    setSessionError(false);
    const session = await authService.register(details);
    storeToken(session.token);
    setUser(session.user);
    if (session.user.preferredLanguage) {
      await i18n.changeLanguage(session.user.preferredLanguage);
    }
    return session.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (window.localStorage.getItem(ACCESS_TOKEN_KEY)) {
        await authService.logout();
      }
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (profile) => {
    const updatedUser = await authService.updateProfile(profile);
    setUser(updatedUser);
    if (profile.preferredLanguage) {
      await i18n.changeLanguage(profile.preferredLanguage);
    }
    return updatedUser;
  }, []);

  const updateAvatar = useCallback(async (file) => {
    const updatedUser = await authService.updateAvatar(file);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const updateSettings = useCallback(async (preferences) => {
    const updatedUser = await authService.updateSettings(preferences);
    setUser(updatedUser);
    if (preferences.preferredLanguage) {
      await i18n.changeLanguage(preferences.preferredLanguage);
    }
    return updatedUser;
  }, []);

  const changePassword = useCallback(
    async (passwords) => {
      const result = await authService.changePassword(passwords);
      clearSession();
      return result;
    },
    [clearSession],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      sessionError,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      clearSession,
      updateProfile,
      updateAvatar,
      updateSettings,
      changePassword,
    }),
    [
      user,
      loading,
      sessionError,
      login,
      register,
      logout,
      clearSession,
      updateProfile,
      updateAvatar,
      updateSettings,
      changePassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

