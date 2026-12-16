import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Notice | EVOLVE Business Summit 2027",
  description: "How EVOLVE Business Summit handles attendee registration information."
};

const sections = [
  { title: "1. Information collected", body: "If you submit an interest registration, we may collect your name, email address, phone number and selected ticket category. Technical information may also be processed by the website host to keep the site secure and operational." },
  { title: "2. Why information is used", body: "Registration information is used to create and manage an attendee reference, communicate relevant summit updates, plan event capacity and support event administration. It is not used to confirm payment or admission." },
  { title: "3. Service providers", body: "Website hosting, database and email delivery providers may process information on behalf of the organisers where those services are configured. Information should only be made available to personnel and providers who need it for event administration." },
  { title: "4. Retention and security", body: "Information should be retained only for as long as it is reasonably needed for registration administration, event delivery, legitimate record-keeping or legal obligations. The organisers use access controls and reasonable technical safeguards, but no online service can guarantee absolute security." },
  { title: "5. Sharing", body: "Registration information is not intended for sale. It may be disclosed where necessary to operate the summit, comply with a lawful request, protect the rights or safety of attendees and organisers, or address a security incident." },
  { title: "6. Your choices", body: "You may choose not to submit the registration form. If you need to request access, correction or deletion of information, use the official organiser contact channel when it is published. Some records may need to be retained where a legal or operational obligation applies." },
  { title: "7. Updates to this notice", body: "This notice may be updated as the event, registration process and service providers are confirmed. The version published on this page is the current website notice." }
];

export default function PrivacyPage() {
  return <main className="legal-page"><header className="legal-header"><Link href="/" className="legal-brand"><b>E.</b><span>EVOLVE<small>BUSINESS SUMMIT</small></span></Link><Link href="/register" className="legal-back"><ArrowLeft size={15}/> REGISTRATION</Link></header><article className="legal-shell"><span className="legal-kicker">EVENT INFORMATION / PRIVACY</span><h1>Privacy<br/><em>notice.</em></h1><p className="legal-intro">This notice explains how Blue Horizon Organization, as organiser of EVOLVE Business Summit 2027, intends to handle information submitted through this website.</p><div className="legal-meta">EVOLVE BUSINESS SUMMIT 2027 <span>·</span> LAST REVIEWED: DECEMBER 2026</div>{sections.map(section=><section className="legal-section" key={section.title}><h2>{section.title}</h2><p>{section.body}</p></section>)}<aside className="legal-callout"><b>Registration status</b><p>Registration is not open unless announced by the organisers. Any registration acknowledgement is not a paid ticket or guarantee of admission.</p></aside><Link href="/terms" className="legal-related">Read the website and event terms <span>→</span></Link></article><footer className="legal-footer"><span>© 2027 EVOLVE BUSINESS SUMMIT</span><Link href="/">BACK TO SUMMIT</Link></footer></main>;
}
