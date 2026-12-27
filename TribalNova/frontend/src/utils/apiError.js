export function getApiErrorMessage(error, fallback) {
  const responseData = error?.response?.data;
  const validationMessage = responseData?.errors?.[0]?.message;
  return validationMessage || responseData?.message || fallback;
}


// Messages for sign-in and registration that say what went wrong when the server could not be reached.
export function getAuthErrorMessage(error, t) {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return t("auth.serverSlow");
  if (error?.isAxiosError && !error.response) return t("auth.networkError");
  const { status, data } = error?.response || {};
  if (status === 409 && /email/.test(data?.message)) return t("auth.emailTaken");
  if (status === 409 && /phone/.test(data?.message)) return t("auth.phoneTaken");
  // The API always answers with JSON that has a message. A 404/405 without one comes from the
  // website host itself, which means VITE_API_URL was not set when the site was built.
  if ((status === 404 || status === 405) && !data?.message) return t("auth.notConnected");
  return getApiErrorMessage(error, t("auth.unexpectedError"));
}
