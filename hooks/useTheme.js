import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

export function useTheme() {
  const { theme, setTheme } = useContext(PreferencesContext);
  return { theme, setTheme };
}
