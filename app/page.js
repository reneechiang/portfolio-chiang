"use client";

import RecruiterView from "@/components/RecruiterView";
import RidePlaceholder from "@/components/RidePlaceholder";
import { useRecruiter } from "@/hooks/useRecruiter";

export default function Home() {
  const { recruiter } = useRecruiter();
  return recruiter ? <RecruiterView /> : <RidePlaceholder />;
}
