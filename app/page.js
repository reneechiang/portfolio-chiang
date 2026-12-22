"use client";

import { useState } from "react";
import RecruiterView from "@/components/RecruiterView";
import Station from "@/components/scenes/Station";
import Train from "@/components/scenes/Train";
import { useRecruiter } from "@/hooks/useRecruiter";

export default function Home() {
  const { recruiter } = useRecruiter();
  // The station being shown, or null while on the train.
  const [station, setStation] = useState(null);

  if (recruiter) return <RecruiterView />;
  if (station) return <Station id={station} />;
  return <Train onSelect={setStation} />;
}
