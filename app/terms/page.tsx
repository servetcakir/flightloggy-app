import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, PolicySection, policyLinkClass } from "@/components/policy-page";

export const metadata: Metadata = { title: "Terms of Service | FlightLoggy" };

export default function TermsPage() {
  return (
    <PolicyPage title="Terms of Service" updated="December 30, 2026">
      <p>
        FlightLoggy is run by Servet Cakir, an independent developer. By using this website, you agree to these terms.
        The{" "}
        <Link href="/privacy" className={policyLinkClass}>
          Privacy Policy
        </Link>{" "}
        explains how your data is handled.
      </p>

      <PolicySection title="Use of FlightLoggy">
        <p>
          FlightLoggy is a personal logbook for tracking flights, aircraft, airlines, airports, notes and travel
          statistics. You are responsible for the accuracy of what you enter. Distances and durations are estimates. Do
          not use FlightLoggy for navigation, or as an official record of pilot hours.
        </p>
      </PolicySection>

      <PolicySection title="Your account">
        <p>
          You must be at least 13 years old, and old enough to agree to these terms where you live. Use a strong
          password, keep it private, and tell us if someone else has used your account.
        </p>
      </PolicySection>

      <PolicySection title="Your content">
        <p>
          Your flights, notes and photos stay yours. You allow us to store and show them only as needed to run the
          service for you. If you turn on a public profile, you also allow us to show what you chose there to anyone who
          opens it. Upload only photos you have the right to use.
        </p>
      </PolicySection>

      <PolicySection title="Acceptable use">
        <p>
          Do not misuse FlightLoggy, attempt to access other users&apos; data, interfere with the service, pretend to
          be someone else, upload harmful content, or use the service for unlawful purposes. We may close an account that does.
        </p>
      </PolicySection>

      <PolicySection title="Availability and changes">
        <p>
          We try to keep FlightLoggy reliable, but it is an early version and we cannot guarantee that it will always
          be available or free of errors. Features may change or be removed. Export your flights from time to time if
          you want an offline copy.
        </p>
        <p>
          FlightLoggy is provided as it is. As far as the law allows, we are not responsible for losses that come from
          using it or from not being able to use it. Nothing here limits rights that the law gives you.
        </p>
      </PolicySection>

      <PolicySection title="Airline names and logos">
        <p>
          Airline names and logos belong to their owners. FlightLoggy shows them to identify flights and is not
          connected to any airline.
        </p>
      </PolicySection>

      <PolicySection title="Changes to these terms and contact">
        <p>
          When these terms change, we update the date above. For questions, use the{" "}
          <Link href="/contact" className={policyLinkClass}>
            Contact page
          </Link>
          .
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
