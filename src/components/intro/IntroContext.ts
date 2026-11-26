"use client";

import { createContext, useContext } from "react";

export const IntroContext = createContext<{ replay: () => void } | null>(null);

export function useIntro() {
  const value = useContext(IntroContext);
  if (!value) throw new Error("useIntro must be used inside IntroController");
  return value;
}
