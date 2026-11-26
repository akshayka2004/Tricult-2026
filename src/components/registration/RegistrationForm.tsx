"use client";

/** Interface only. Validation and delivery live in src/lib/registration.ts. */
import { type FormEvent, type ReactNode, useId, useState } from "react";
import { EVENTS } from "@/data/events";
import {
  type RegistrationConfig,
  type RegistrationErrors,
  type RegistrationRequest,
  submitRegistration,
  validateRegistration,
} from "@/lib/registration";

const EMPTY: RegistrationRequest = {
  name: "",
  email: "",
  phone: "",
  institution: "",
  eventId: "",
  consent: false,
};

type Status = { kind: "idle" | "sending" | "done" } | { kind: "failed"; message: string };

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-extrabold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function RegistrationForm({ config }: { config: RegistrationConfig }) {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  if (config.mode === "external") {
    return (
      <div>
        <p className="text-xl font-semibold">Sign-ups are handled on the official form.</p>
        <a
          className="btn btn-primary mt-5"
          href={config.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open the registration form
        </a>
      </div>
    );
  }

  if (status.kind === "done") {
    return (
      <div role="status">
        <p className="font-display text-4xl uppercase">You are on the list</p>
        <p className="mt-2 text-lg">The registration service accepted your details.</p>
        <button
          type="button"
          className="btn mt-5"
          onClick={() => {
            setValues(EMPTY);
            setStatus({ kind: "idle" });
          }}
        >
          Register someone else
        </button>
      </div>
    );
  }

  const closed = config.mode === "closed";
  const id = (name: keyof RegistrationRequest) => `${uid}-${name}`;
  const set = <K extends keyof RegistrationRequest>(name: K, value: RegistrationRequest[K]) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };
  const wire = (name: keyof RegistrationRequest) => ({
    id: id(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateRegistration(values);
    setErrors(found);
    const first = Object.keys(found)[0] as keyof RegistrationRequest | undefined;
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    const result = await submitRegistration(config, values);
    setStatus(result.ok ? { kind: "done" } : { kind: "failed", message: result.message });
  }

  return (
    <form noValidate onSubmit={submit}>
      {closed && (
        <p className="mb-6 border-4 border-ink bg-acid p-4 text-lg font-bold">
          Registration is not open yet. This is a preview of the form and it sends nothing.
        </p>
      )}
      <fieldset
        disabled={closed || status.kind === "sending"}
        className="grid gap-5 sm:grid-cols-2"
      >
        <legend className="sr-only">Your details</legend>
        <Field id={id("name")} label="Full name" error={errors.name}>
          <input
            {...wire("name")}
            className="field"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </Field>
        <Field id={id("email")} label="Email" error={errors.email}>
          <input
            {...wire("email")}
            className="field"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </Field>
        <Field id={id("phone")} label="Phone" error={errors.phone}>
          <input
            {...wire("phone")}
            className="field"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </Field>
        <Field id={id("institution")} label="College or organisation (optional)">
          <input
            {...wire("institution")}
            className="field"
            autoComplete="organization"
            value={values.institution}
            onChange={(e) => set("institution", e.target.value)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field id={id("eventId")} label="Event" error={errors.eventId}>
            <select
              {...wire("eventId")}
              className="field"
              value={values.eventId}
              onChange={(e) => set("eventId", e.target.value)}
            >
              <option value="">Choose an event</option>
              {EVENTS.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.isSample ? `${event.name} (sample)` : event.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 font-semibold">
            <input
              {...wire("consent")}
              type="checkbox"
              className="mt-1 size-5 accent-ink"
              checked={values.consent}
              onChange={(e) => set("consent", e.target.checked)}
            />
            The organisers may contact me about this registration.
          </label>
          {errors.consent && (
            <p id={`${id("consent")}-error`} className="field-error mt-2">
              {errors.consent}
            </p>
          )}
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-primary">
            {status.kind === "sending" ? "Sending" : "Send registration"}
          </button>
        </div>
      </fieldset>
      {status.kind === "failed" && (
        <p role="alert" className="field-error mt-4">
          {status.message}
        </p>
      )}
    </form>
  );
}
