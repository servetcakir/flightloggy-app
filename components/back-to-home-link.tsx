import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackToHomeLink() {
  return (
    <div className="mt-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-sky-300 transition hover:text-sky-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>
    </div>
  );
}
