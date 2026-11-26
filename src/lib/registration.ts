/**
 * Integration layer for sign-ups. The form knows nothing about where data goes: it validates
 * with `validateRegistration` and hands the result to `submitRegistration`. With no backend
 * configured the form is closed and nothing can be sent.
 */
export type RegistrationConfig =
  { mode: "closed" } | { mode: "external"; url: string } | { mode: "api"; endpoint: string };

export interface RegistrationRequest {
  name: string;
  email: string;
  phone: string;
  institution: string;
  eventId: string;
  consent: boolean;
}

export type RegistrationErrors = Partial<Record<keyof RegistrationRequest, string>>;

export type RegistrationResult = { ok: true } | { ok: false; message: string };

/**
 * An external form wins over an API. Only https addresses and same-site paths are accepted;
 * anything else leaves registration closed.
 */
export function resolveRegistrationConfig(url?: string, endpoint?: string): RegistrationConfig {
  const safeUrl = url?.trim();
  if (safeUrl?.startsWith("https://")) return { mode: "external", url: safeUrl };
  const safeEndpoint = endpoint?.trim();
  if (safeEndpoint && (safeEndpoint.startsWith("https://") || /^\/(?!\/)/.test(safeEndpoint)))
    return { mode: "api", endpoint: safeEndpoint };
  return { mode: "closed" };
}

export function validateRegistration(request: RegistrationRequest): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (request.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(request.email.trim()))
    errors.email = "Enter an email address like name@example.com.";
  const digits = request.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(request.phone.trim()) || digits.length < 10 || digits.length > 15)
    errors.phone = "Enter a phone number with 10 to 15 digits.";
  if (!request.eventId) errors.eventId = "Choose an event.";
  if (!request.consent) errors.consent = "Tick the box so the organisers can contact you.";
  return errors;
}

export async function submitRegistration(
  config: RegistrationConfig,
  request: RegistrationRequest,
  send: typeof fetch = fetch,
): Promise<RegistrationResult> {
  if (config.mode !== "api")
    return { ok: false, message: "Registration is not open on this page." };
  try {
    const response = await send(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return { ok: true };
    return {
      ok: false,
      message: `Your registration was not saved (error ${response.status}). Please try again.`,
    };
  } catch {
    return {
      ok: false,
      message: "We could not reach the registration service. Check your connection and try again.",
    };
  }
}
