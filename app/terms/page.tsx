import Link from "next/link";
import { BackToHomeLink } from "@/components/back-to-home-link";

export default function TermsPage() {
  return (
    <main className="page-container">
      <div className="glass-card mx-auto max-w-3xl p-8">
        <h1 className="mb-4 text-3xl font-bold text-white">
          Terms of Service
        </h1>

        <p className="mb-6 text-sm text-slate-400">
          Last updated: June 2026
        </p>

        <div className="space-y-5 text-sm leading-relaxed text-slate-300">
          <p>
            Welcome to FlightLoggy. By using this website, you agree to these
            Terms of Service.
          </p>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Use of FlightLoggy
            </h2>
            <p>
              FlightLoggy is provided as a personal aviation logbook for
              tracking flights, aircraft, airlines, airports, notes, and travel
              statistics. You are responsible for the accuracy of the data you
              enter.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Account responsibility
            </h2>
            <p>
              You are responsible for keeping your account secure and for any
              activity that occurs under your account. Please use a strong
              password and keep your login information private.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Data and availability
            </h2>
            <p>
              We try to keep FlightLoggy reliable, but we cannot guarantee that
              the service will always be available, error-free, or uninterrupted.
              You should export your data periodically if you want an offline
              copy.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Acceptable use
            </h2>
            <p>
              Do not misuse FlightLoggy, attempt to access other users&apos;
              data, interfere with the service, upload harmful content, or use
              the service for unlawful purposes.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Changes to the service
            </h2>
            <p>
              FlightLoggy may change, improve, or remove features over time,
              especially during the alpha stage.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-white">
              Contact
            </h2>
            <p>
              For questions about these terms, contact us through the{" "}
              <Link href="/contact" className="text-sky-300 hover:text-sky-200">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>

        <BackToHomeLink />
      </div>
    </main>
  );
}
