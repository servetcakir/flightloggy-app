import type { Metadata } from "next";
import { PolicyPage, PolicySection, policyLinkClass } from "@/components/policy-page";

export const metadata: Metadata = { title: "Privacy Policy | FlightLoggy" };

const email = (
  <a href="mailto:support@flightloggy.com" className={policyLinkClass}>
    support@flightloggy.com
  </a>
);

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy Policy" updated="December 30, 2026">
      <p>
        FlightLoggy is a personal flight logbook, run by Servet Cakir, an independent developer. This page explains
        what FlightLoggy stores about you, who can see it, and how to remove it.
      </p>

      <PolicySection title="Information we collect">
        <ul>
          <li>Your account: email address and password. We never see your password, only a protected form of it is stored.</li>
          <li>
            Your profile: display name and, if you add one, a photo. If you set up a public profile, also its username
            and what you chose to show.
          </li>
          <li>
            Your flights: flight number, airline, airports, aircraft, dates, times, distance, duration and, if you add
            them, seat, cabin class, tail number and notes.
          </li>
          <li>
            Usage: which page was opened, how fast it loaded, the site you came from, your browser, device type and
            approximate location, such as a city.
          </li>
          <li>
            Technical records: our hosting providers process your IP address and similar details to deliver the site,
            sign you in and stop abuse.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="How we use it">
        <p>
          We use it to run your account, show your flights and statistics, send account emails such as a password
          reset, keep the service secure, and find out what to improve. We do not sell your data, show ads or use your
          flights for marketing.
        </p>
      </PolicySection>

      <PolicySection title="Who can see it">
        <ul>
          <li>
            Other people cannot see your flights, notes or email address. They can see totals from your flights only if
            you make a public profile.
          </li>
          <li>
            A public profile is off until you turn it on. Anyone who has or guesses its address can then open it, without
            an account. It shows your username, display name, traveler rank, and your total flights, miles, time in the
            air and countries. You choose if it also shows flights per year, airlines, aircraft types, your photo,
            the badges you earned, or a map with your airports and routes. The airports can tell people where you live.
            Some badges tell a little more about your flights, such as that you flew at night, in business or first
            class, or twice on the same aircraft.
          </li>
          <li>
            A public profile never shows your email, flight numbers, exact dates, times, seats, cabin classes, tail
            numbers or notes. A flight counts a week after its date. We ask search engines not to list these pages. You
            can turn the profile off at any time, but we cannot take back what someone already saved.
          </li>
          <li>
            Your profile photo has a public web address, even without a public profile. Anyone who has the exact address
            can open it, also after you turn a public profile off. Do not upload a photo you want to keep private.
          </li>
          <li>
            The developer can access the database to run and repair the service, and looks at your data only when that
            is needed or when you ask for help.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Services we use">
        <ul>
          <li>Supabase stores accounts, flights and photos, and handles sign-in.</li>
          <li>
            Vercel hosts the site. Its Web Analytics and Speed Insights measure visits and loading speed. They are
            designed not to connect a visit to your name, account or IP address.
          </li>
          <li>Cloudflare passes traffic to the site and protects it from attacks.</li>
        </ul>
        <p>
          They handle data on our behalf and may process it in the United States and other countries. We may also share
          data when the law requires it.
        </p>
      </PolicySection>

      <PolicySection title="Cookies">
        <p>
          FlightLoggy uses cookies to keep you signed in, and Cloudflare may set one to tell people from bots. Your
          browser may also store small settings that make the site work. There are no advertising cookies.
        </p>
      </PolicySection>

      <PolicySection title="How long we keep it">
        <p>
          We keep your account and flights until you delete them. You can delete a flight at any time, or your whole
          account from your profile page. Deleting the account removes your email, sign-in, profile photo, public profile and
          all saved flights. Copies in our providers&apos; backups and technical records can remain for a limited time.
        </p>
      </PolicySection>

      <PolicySection title="Your choices">
        <p>
          You can see and correct your data in the app, and export your flights as a CSV file. Depending on where you
          live, you may have more rights, such as asking for a copy of all your data or objecting to how it is used.
          Write to {email} and we will help, wherever you live.
        </p>
      </PolicySection>

      <PolicySection title="Children">
        <p>
          FlightLoggy is not meant for children under 13. If you believe a child has made an account, tell us and we
          will delete it.
        </p>
      </PolicySection>

      <PolicySection title="Changes and contact">
        <p>
          When this policy changes, we update the date above. If a change matters to how your data is used, we will
          point it out on the site or by email. For questions, write to {email}.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
