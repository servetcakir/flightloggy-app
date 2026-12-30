"use client";

import { PageProblem } from "@/components/page-problem";

export default function PageError({ error }: { error: Error & { digest?: string } }) {
  return <PageProblem error={error} />;
}
