type AuthProblem = { code?: string; name?: string; message: string };

const messages: Record<string, string> = {
  invalid_credentials: "This email and password do not match. Check both, or reset your password.",
  email_not_confirmed: "Confirm your email first. Open the link in the email you got when you signed up.",
  user_already_exists: "There is already an account with this email. Log in instead.",
  weak_password: "This password is too easy to guess. Use a longer one.",
  same_password: "This is already your password. Choose a different one.",
  over_email_send_rate_limit: "Too many emails were sent. Wait a few minutes and try again.",
  over_request_rate_limit: "Too many tries. Wait a few minutes and try again.",
};

/** What went wrong with signing in, in words that say what to do next. */
export function authMessage({ code, name, message }: AuthProblem) {
  if (name === "AuthSessionMissingError") return "This link is no longer valid. Ask for a new one.";
  if (name === "AuthRetryableFetchError") return "FlightLoggy could not be reached. Check your connection and try again.";

  return (code && Object.hasOwn(messages, code) && messages[code]) || message;
}

export const MIN_PASSWORD = 6;

export function emailProblem(email: string) {
  if (!email.trim()) return "Enter your email address.";
  // The confirmation email is the real check. This only finds typing mistakes.
  return /^\S+@\S+\.\S+$/.test(email.trim()) ? "" : "This does not look like an email address.";
}

export function newPasswordProblems(password: string, repeated: string) {
  const short = password.length < MIN_PASSWORD;

  return {
    password: short ? `Use at least ${MIN_PASSWORD} characters.` : "",
    repeated: !short && password !== repeated ? "The two passwords are not the same." : "",
  };
}
