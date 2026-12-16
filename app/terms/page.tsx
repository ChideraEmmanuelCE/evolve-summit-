import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Website & Event Terms | EVOLVE Business Summit 2027",
  description: "Website, registration and event information terms for EVOLVE Business Summit 2027."
};

const sections = [
  { title: "1. Event information", body: "EVOLVE Business Summit 2027 is being planned by Blue Horizon Organization for March 2027 in Nigeria. The exact date, venue, programme, speakers and event arrangements have not yet been confirmed. Published information may change as planning progresses." },
  { title: "2. Registration acknowledgement", body: "Where registration is made available, submitting the form records an expression of interest and creates an attendee reference. An acknowledgement, reference or QR code is not proof of payment, a paid ticket, a reservation of a seat or a guarantee of admission." },
  { title: "3. Ticket prices and availability", body: "Any ticket categories or prices displayed before an official ticket launch are proposals only. Final prices, inclusions, availability, sale periods and admission conditions will be announced by the organisers. Do not make a payment to an unofficial account or link." },
  { title: "4. Payments", body: "Payment collection is not enabled through this website at this time. No payment should be considered due based solely on a proposed price shown here. Official payment instructions will be published only when the organisers confirm that ticket sales are live." },
  { title: "5. Programme and speakers", body: "Session descriptions, speakers, partners and programme elements may be indicative until formally confirmed. The organisers may make reasonable changes to the programme and event arrangements and will communicate material updates through official channels." },
  { title: "6. Acceptable website use", body: "You agree not to misuse the website, attempt unauthorised access, interfere with its operation, submit misleading information or use the registration process for spam, fraud or unlawful activity." },
  { title: "7. Third-party services", body: "The website may rely on third-party hosting, communication or other services. Those services may have their own terms and privacy practices. The organisers are not responsible for the content or availability of external websites." },
  { title: "8. Changes and contact", body: "These terms may be updated as event arrangements are finalised. Questions should be directed through the official organiser contact details once they are published on the summit website or official channels." }
];

export default function TermsPage() {
  return <main className="legal-page"><header className="legal-header"><Link href="/" className="legal-brand"><b>E.</b><span>EVOLVE<small>BUSINESS SUMMIT</small></span></Link><Link href="/register" className="legal-back"><ArrowLeft size={15}/> REGISTRATION</Link></header><article className="legal-shell"><span className="legal-kicker">EVENT INFORMATION / TERMS</span><h1>Website &<br/><em>event terms.</em></h1><p className="legal-intro">Please read these terms before using the EVOLVE Business Summit website or submitting an interest registration.</p><div className="legal-meta">EVOLVE BUSINESS SUMMIT 2027 <span>·</span> LAST REVIEWED: DECEMBER 2026</div>{sections.map(section=><section className="legal-section" key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}<aside className="legal-callout"><b>Important</b><p>Do not send money until an official ticket launch and verified payment instructions have been announced by the organisers.</p></aside><Link href="/privacy" className="legal-related">Read the privacy notice <span>→</span></Link></article><footer className="legal-footer"><span>© 2027 EVOLVE BUSINESS SUMMIT</span><Link href="/">BACK TO SUMMIT</Link></footer></main>;
}
