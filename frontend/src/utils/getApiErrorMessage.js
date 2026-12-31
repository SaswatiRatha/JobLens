export const getApiErrorMessage = (error, fallbackMessage) => {
  const responseMessage = error?.response?.data?.message;

  if (typeof responseMessage === "string" && responseMessage.trim()) {
    return responseMessage;
  }

  if (!error?.response && error?.request) {
    return "We couldn't reach JobLens. Check your connection and try again.";
  }

  return fallbackMessage;
};
