import { useCallback, useEffect, useState } from "react";
import type { View } from "../types";

const readHash = (): View => {
  const h = window.location.hash.replace("#", "");
  return h === "users" || h === "profile" ? h : "dashboard";
};

export function useView() {
  const [view, setView] = useState<View>(readHash);

  // Keep in sync with the address bar (back/forward buttons, manual edits).
  useEffect(() => {
    const onChange = () => setView(readHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((v: View) => {
    window.location.hash = v;
  }, []);

  // Used on logout so the next login always starts on the dashboard.
  const reset = useCallback(() => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setView("dashboard");
  }, []);

  return { view, navigate, reset };
}
