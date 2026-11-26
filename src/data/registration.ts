/**
 * Where sign-ups go. Set one variable at build time to open registration:
 *   NEXT_PUBLIC_REGISTRATION_URL       an external form (https)
 *   NEXT_PUBLIC_REGISTRATION_ENDPOINT  an API that accepts the JSON request
 */
import { resolveRegistrationConfig } from "@/lib/registration";

export const REGISTRATION = resolveRegistrationConfig(
  process.env.NEXT_PUBLIC_REGISTRATION_URL,
  process.env.NEXT_PUBLIC_REGISTRATION_ENDPOINT,
);
