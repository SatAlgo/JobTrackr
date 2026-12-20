import { useEffect, useState } from "react";

// useState that survives reloads; falls back to the default if the stored value is no longer allowed.
export default function usePersistentState(key, initial, allowed) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null && (!allowed || allowed.includes(stored)) ? stored : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { window.localStorage.setItem(key, value); } catch {}
  }, [key, value]);
  return [value, setValue];
}
