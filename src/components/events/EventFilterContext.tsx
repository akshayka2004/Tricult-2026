"use client";

/** The chosen culture, shared by the posters, the culture explorer and the event list. */
import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { CultureId } from "@/data/cultures";

interface Selection {
  /** Culture open in the explorer. */
  culture: CultureId;
  setCulture: (id: CultureId) => void;
  /** Category shown in the event list. */
  filter: CultureId | "all";
  setFilter: (value: CultureId | "all") => void;
}

const Context = createContext<Selection | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [culture, setCulture] = useState<CultureId>("professionals");
  const [filter, setFilter] = useState<CultureId | "all">("all");
  const value = useMemo(() => ({ culture, setCulture, filter, setFilter }), [culture, filter]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSelection() {
  const value = useContext(Context);
  if (!value) throw new Error("useSelection must be used inside SelectionProvider");
  return value;
}
