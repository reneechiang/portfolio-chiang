import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

// Whether the visitor has been through the fare gate, saved for next time,
// so the intro plays only once.
export function useHasRidden() {
  const { hasRidden, setHasRidden } = useContext(PreferencesContext);
  return { hasRidden, setHasRidden };
}
