/** Data and integration logic, checked without a browser. */
import { expect, test } from "@playwright/test";
import type { FestEvent } from "../src/data/events";
import { buildProgramme, formatDate, formatTimeRange } from "../src/lib/programme";
import {
  resolveRegistrationConfig,
  submitRegistration,
  validateRegistration,
} from "../src/lib/registration";

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "desktop", "logic only needs to run once");
});

const event = (id: string, day: string | null, startTime: string | null) =>
  ({ id, day, startTime }) as FestEvent;

test("programme sorts by time and keeps events with no day", () => {
  const groups = buildProgramme(
    [
      event("late", "a", "17:00"),
      event("loose", null, null),
      event("untimed", "a", null),
      event("early", "a", "09:30"),
      event("unknown", "z", "10:00"),
    ],
    [
      { id: "a", label: "Day A", date: null },
      { id: "empty", label: "Nothing", date: null },
    ],
  );
  expect(groups.map((group) => [group.id, group.events.map((e) => e.id)])).toEqual([
    ["a", ["early", "late", "untimed"]],
    ["unscheduled", ["unknown", "loose"]],
  ]);
});

test("dates and times read naturally", () => {
  expect(formatTimeRange("00:05", "12:00")).toBe("12:05 am to 12:00 pm");
  expect(formatTimeRange(null, "12:00")).toBe("To be announced");
  expect(formatDate("2027-01-09")).toContain("9 January 2027");
});

test("registration stays closed unless safely configured", () => {
  expect(resolveRegistrationConfig()).toEqual({ mode: "closed" });
  expect(resolveRegistrationConfig("http://insecure.example")).toEqual({ mode: "closed" });
  expect(resolveRegistrationConfig("javascript:alert(1)", "//other.example")).toEqual({
    mode: "closed",
  });
  expect(resolveRegistrationConfig("https://forms.example/x", "/api/r")).toEqual({
    mode: "external",
    url: "https://forms.example/x",
  });
  expect(resolveRegistrationConfig("", "/api/r")).toEqual({ mode: "api", endpoint: "/api/r" });
});

const complete = {
  name: "Anu Thomas",
  email: "anu@example.com",
  phone: "9847012345",
  institution: "",
  eventId: "band-night",
  consent: true,
};

test("validation accepts a complete request and rejects bad fields", () => {
  expect(validateRegistration(complete)).toEqual({});
  const errors = validateRegistration({
    ...complete,
    name: " ",
    email: "anu@",
    phone: "call me",
    consent: false,
  });
  expect(Object.keys(errors)).toEqual(["name", "email", "phone", "consent"]);
});

test("closed registration never calls the network", async () => {
  let called = false;
  const result = await submitRegistration({ mode: "closed" }, complete, async () => {
    called = true;
    return new Response();
  });
  expect(result.ok).toBe(false);
  expect(called).toBe(false);
});

test("a network failure is reported, not thrown", async () => {
  const result = await submitRegistration({ mode: "api", endpoint: "/r" }, complete, async () => {
    throw new Error("offline");
  });
  expect(result).toMatchObject({ ok: false });
});
