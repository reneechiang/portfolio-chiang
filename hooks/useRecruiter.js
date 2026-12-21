import { useContext } from "react";
import { PreferencesContext } from "@/components/PreferencesProvider";

export function useRecruiter() {
  const { recruiter, setRecruiter } = useContext(PreferencesContext);
  return { recruiter, setRecruiter };
}
