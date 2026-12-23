import { useSyncExternalStore } from "react";
import { useRecruiter } from "./useRecruiter";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(listener) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

// True when animations may play: not in recruiter view, and the visitor's
// device doesn't ask for reduced motion. Updates live if either changes.
// Always false on the server, so nothing starts before the page knows.
export function useMotionAllowed() {
  const { recruiter } = useRecruiter();
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
  return !recruiter && !reduced;
}
