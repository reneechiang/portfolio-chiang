import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

// Volume settings only. Nothing plays yet.
export function useSound() {
  const { sound, setSound } = useContext(PreferencesContext);
  return { sound, setSound };
}
