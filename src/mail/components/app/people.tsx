"use client";

import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;

/** The time now, moving on each minute. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), MINUTE_MS);
    return () => clearInterval(t);
  }, []);
  return now;
}
