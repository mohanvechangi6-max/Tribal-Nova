export function getApiErrorMessage(error, fallback) {
  const responseData = error?.response?.data;
  const validationMessage = responseData?.errors?.[0]?.message;
  return validationMessage || responseData?.message || fallback;
}

