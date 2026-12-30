import Link from "next/link";
import { authButton, AuthHeading, AuthLayout, authLink } from "@/components/auth";

/** Where a link from an email ends up when it cannot be used. */
export default function AuthErrorPage() {
  return (
    <AuthLayout>
      <AuthHeading title="This link did not work">
        It may be too old, or it was used before. If you already confirmed your email, you can just log in.
      </AuthHeading>
      <div className="mt-8 space-y-5">
        <Link href="/auth" className={authButton}>
          Log in
        </Link>
        <p className="text-sm">
          <Link href="/auth/forgot-password" className={authLink}>
            Ask for a new password link
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
