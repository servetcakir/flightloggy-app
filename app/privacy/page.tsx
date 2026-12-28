import { BackToHomeLink } from "@/components/back-to-home-link";

export default function PrivacyPage() {
  return (
    <main className="page-container">
      <div className="glass-card mx-auto max-w-3xl p-8">
        <h1 className="mb-4 text-3xl font-bold text-white">Privacy Policy</h1>

        <p className="mb-6 text-sm text-slate-400">
          Last updated: December 2026
        </p>

        <div className="space-y-5 text-sm leading-relaxed text-slate-300">
          <p>
            FlightLoggy is a personal flight logging application. We collect only
            the information needed to provide the service.
          </p>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Information we collect
            </h2>
            <p>
              We may collect your email address, profile information, uploaded
              avatar, and flight log data such as airlines, airports, aircraft,
              dates, times, notes, distances, and durations.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              How we use your information
            </h2>
            <p>
              We use your information to create your account, store your flight
              history, display statistics, manage authentication, and improve
              FlightLoggy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Data storage
            </h2>
            <p>
              FlightLoggy uses Supabase for authentication, database storage,
              and file storage. Your flight data is protected so that only your
              account can access it.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Data sharing
            </h2>
            <p>
              We do not sell your personal data. We only use trusted service
              providers necessary to operate FlightLoggy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Deleting your account
            </h2>
            <p>
              You can delete your account from your profile page. This removes
              your email, sign-in, profile photo and all saved flights.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Contact
            </h2>
            <p>
              For privacy questions, contact us at{" "}
              <a
                href="mailto:support@flightloggy.com"
                className="text-sky-300 hover:text-sky-200"
              >
                support@flightloggy.com
              </a>
              .
            </p>
          </section>
        </div>

        <BackToHomeLink />
      </div>
    </main>
  );
}
