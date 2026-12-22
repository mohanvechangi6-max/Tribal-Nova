export function getApiErrorMessage(error, fallback) {
  const responseData = error?.response?.data;
  const validationMessage = responseData?.errors?.[0]?.message;
  return validationMessage || responseData?.message || fallback;
}


// Messages for sign-in and registration that say what went wrong when the server could not be reached.
export function getAuthErrorMessage(error, t) {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return t("auth.serverSlow");
  if (error?.isAxiosError && !error.response) return t("auth.networkError");
  return getApiErrorMessage(error, t("auth.unexpectedError"));
}
